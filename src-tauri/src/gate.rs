use serde_json::Value;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GateViolation {
    pub code: &'static str,
    pub message: String,
}

impl GateViolation {
    pub fn new(code: &'static str, message: impl Into<String>) -> Self {
        Self {
            code,
            message: message.into(),
        }
    }
}

/// Strictly requires loopback HTTP URLs (`http://127.0.0.1:<port>` or `http://[::1]:<port>`).
pub fn validate_loopback_url(raw_url: &str) -> Result<String, GateViolation> {
    let trimmed = raw_url.trim();
    if !trimmed.starts_with("http://") {
        return Err(GateViolation::new(
            "NON_LOOPBACK_ENDPOINT",
            "Yataverse OSDK endpoint must use http:// on loopback only.",
        ));
    }
    let after_scheme = trimmed["http://".len()..].trim_end_matches('/');
    if after_scheme.contains('/')
        || after_scheme.contains('?')
        || after_scheme.contains('#')
        || after_scheme.contains('@')
    {
        return Err(GateViolation::new(
            "NON_LOOPBACK_ENDPOINT",
            format!("Loopback endpoint must not contain userinfo, path, query, or fragment: {trimmed}"),
        ));
    }
    let is_ipv4_loopback = if let Some(port_str) = after_scheme.strip_prefix("127.0.0.1:") {
        matches!(port_str.parse::<u16>(), Ok(1..=65535))
    } else {
        after_scheme == "127.0.0.1"
    };
    let is_ipv6_loopback = if let Some(port_str) = after_scheme.strip_prefix("[::1]:") {
        matches!(port_str.parse::<u16>(), Ok(1..=65535))
    } else {
        after_scheme == "[::1]"
    };

    if !is_ipv4_loopback && !is_ipv6_loopback {
        return Err(GateViolation::new(
            "NON_LOOPBACK_ENDPOINT",
            format!("Only 127.0.0.1 or [::1] loopback endpoints are permitted: {trimmed}"),
        ));
    }

    Ok(format!("http://{after_scheme}"))
}

/// Blocks clinical diagnosis, treatment, or prescription claims (G3).
pub fn validate_non_diagnostic_text(text: &str) -> Result<(), GateViolation> {
    let lower = text.to_ascii_lowercase();
    let blocked = [
        "と診断します",
        "確定診断",
        "治療します",
        "処方します",
        "病気です",
        "うつ病です",
        "適応障害です",
        "clinical diagnosis",
        "diagnose you",
        "prescribe",
    ];
    for pat in blocked {
        if text.contains(pat) || lower.contains(pat) {
            return Err(GateViolation::new(
                "DIAGNOSIS_BOUNDARY_BLOCKED",
                format!("G3 non-diagnostic boundary blocked clinical/diagnostic claim '{pat}'."),
            ));
        }
    }
    Ok(())
}

/// Blocks pseudoscientific or supernatural overclaims (G10).
pub fn validate_epistemic_boundary(text: &str) -> Result<(), GateViolation> {
    let lower = text.to_ascii_lowercase();
    let blocked = [
        "霊魂の実在を証明",
        "超常現象を証明",
        "医学的に治癒を保証",
        "霊的治療",
        "guarantees cure",
        "proves supernatural",
        "proves independent lifeform",
    ];
    for pat in blocked {
        if text.contains(pat) || lower.contains(pat) {
            return Err(GateViolation::new(
                "EPISTEMIC_OVERCLAIM_BLOCKED",
                format!("G10 epistemic guard blocked overclaim '{pat}'."),
            ));
        }
    }
    Ok(())
}

/// Blocks cohort, peer ranking, percentile, leaderboard, and healthscore keys (G8).
pub fn validate_no_cohort_comparison(value: &Value) -> Result<(), GateViolation> {
    match value {
        Value::Object(map) => {
            for (k, v) in map {
                let norm: String = k
                    .to_ascii_lowercase()
                    .chars()
                    .filter(|c| *c != '-' && *c != '_')
                    .collect();
                for frag in [
                    "cohort",
                    "peer",
                    "percentile",
                    "leaderboard",
                    "healthscore",
                    "ranking",
                ] {
                    if norm.contains(frag) {
                        return Err(GateViolation::new(
                            "COHORT_COMPARISON_FORBIDDEN",
                            format!("G8 forbids cohort/ranking field '{k}'."),
                        ));
                    }
                }
                validate_no_cohort_comparison(v)?;
            }
            Ok(())
        }
        Value::Array(items) => {
            for item in items {
                validate_no_cohort_comparison(item)?;
            }
            Ok(())
        }
        _ => Ok(()),
    }
}

/// Blocks bearer tokens or secret material in payload values.
pub fn validate_no_secrets(value: &Value) -> Result<(), GateViolation> {
    match value {
        Value::Object(map) => {
            for (k, v) in map {
                let kl = k.to_ascii_lowercase();
                if kl.contains("secret") || kl.contains("privatekey") || kl == "authorization" {
                    return Err(GateViolation::new(
                        "SECRET_EGRESS_FORBIDDEN",
                        format!("Secret or credential key '{k}' is forbidden in OSDK payloads."),
                    ));
                }
                validate_no_secrets(v)?;
            }
            Ok(())
        }
        Value::Array(items) => {
            for item in items {
                validate_no_secrets(item)?;
            }
            Ok(())
        }
        Value::String(s) => {
            if s.starts_with("Bearer ") || s.contains("BEGIN PRIVATE KEY") {
                return Err(GateViolation::new(
                    "SECRET_EGRESS_FORBIDDEN",
                    "Bearer tokens or private keys are forbidden in OSDK payloads.",
                ));
            }
            Ok(())
        }
        _ => Ok(()),
    }
}

const DEVICE_ONLY_TYPES: &[&str] = &[
    "PersonalObservation",
    "WellbecomingWindowAssessment",
    "SpiritNode",
    "SpiritManifoldSnapshot",
    "WellbecomingAttunementContext",
    "DomesticPlace",
    "PlaceMemoryImprint",
    "PlaceResonanceLinkRecord",
];

const ALLOWED_LOOPBACK_OBJECT_TYPES: &[&str] = &[
    "SpiritResearchStage",
    "SpiritResearchHypothesis",
    "WellbecomingDimension",
    "SpiritAuditRecord",
];

const DEVICE_ONLY_ACTIONS: &[&str] = &[
    "record-personal-observation",
    "recordPersonalObservation",
    "compute-wellbecoming-assessment",
    "computeWellbecomingAssessment",
    "upsert-spirit-node",
    "upsertSpiritNode",
    "compute-spirit-manifold-snapshot",
    "computeSpiritManifoldSnapshot",
    "propose-attunement-context",
    "proposeAttunementContext",
    "update-attunement-context-status",
    "updateAttunementContextStatus",
    "register-domestic-place",
    "registerDomesticPlace",
    "record-place-memory-imprint",
    "recordPlaceMemoryImprint",
    "revisit-place-memory-imprint",
    "revisitPlaceMemoryImprint",
    "link-place-spirit-resonance",
    "linkPlaceSpiritResonance",
    "validate-wellbecoming-export",
    "validateWellbecomingExport",
    "clear-device-only-personal-data",
    "clearDeviceOnlyPersonalData",
];

const ALLOWED_LOOPBACK_ACTIONS: &[&str] = &[
    "upsert-research-stage",
    "upsertResearchStage",
    "upsert-research-hypothesis",
    "upsertResearchHypothesis",
    "record-spirit-audit",
    "recordSpiritAudit",
];

fn where_enforces_device_only_false(where_val: &Value) -> bool {
    let Some(map) = where_val.as_object() else {
        return false;
    };
    let kind = map.get("type").and_then(|v| v.as_str());
    if kind == Some("eq")
        && map.get("field").and_then(|v| v.as_str()) == Some("deviceOnlyFlag")
        && map.get("value") == Some(&Value::Bool(false))
    {
        return true;
    }
    if kind == Some("and") {
        if let Some(items) = map.get("value").and_then(|v| v.as_array()) {
            return items.iter().any(where_enforces_device_only_false);
        }
    }
    false
}

fn value_references_device_only(value: &Value) -> bool {
    match value {
        Value::Object(map) => {
            if map.get("deviceOnlyFlag") == Some(&Value::Bool(true)) {
                return true;
            }
            for key in ["objectType", "targetObjectType", "objectTypeApiName", "objectTypeId"] {
                if let Some(s) = map.get(key).and_then(|v| v.as_str()) {
                    if DEVICE_ONLY_TYPES.contains(&s) {
                        return true;
                    }
                }
            }
            if let Some(action) = map.get("actionName").and_then(|v| v.as_str()) {
                if DEVICE_ONLY_ACTIONS.contains(&action) {
                    return true;
                }
            }
            map.values().any(value_references_device_only)
        }
        Value::Array(items) => items.iter().any(value_references_device_only),
        Value::String(s) => DEVICE_ONLY_TYPES.contains(&s.as_str()),
        _ => false,
    }
}

/// Blocks device-only objects, unapproved types/actions, unfiltered SpiritAuditRecord reads, and personal audits from loopback egress (G2).
pub fn validate_non_device_only_request(
    path: &str,
    body: Option<&Value>,
) -> Result<(), GateViolation> {
    let path_only = path.split('?').next().unwrap_or(path);
    let segments: Vec<&str> = path_only.split('/').filter(|s| !s.is_empty()).collect();

    if segments.get(4).copied() == Some("objects") {
        if let Some(&object_type) = segments.get(5) {
            if DEVICE_ONLY_TYPES.contains(&object_type)
                || !ALLOWED_LOOPBACK_OBJECT_TYPES.contains(&object_type)
            {
                return Err(GateViolation::new(
                    "DEVICE_ONLY_SYNC_FORBIDDEN",
                    format!("Object type '{object_type}' is strictly blocked from loopback egress (G2)."),
                ));
            }
            if object_type == "SpiritAuditRecord" {
                let where_ok = body
                    .and_then(|b| b.get("where"))
                    .is_some_and(where_enforces_device_only_false);
                if !where_ok {
                    return Err(GateViolation::new(
                        "DEVICE_ONLY_SYNC_FORBIDDEN",
                        "SpiritAuditRecord loopback reads strictly require where: { type: 'eq', field: 'deviceOnlyFlag', value: false } (G2).",
                    ));
                }
            }
        }
    }

    if segments.get(4).copied() == Some("objectSets") {
        let obj_set = body.and_then(|b| b.get("objectSet"));
        let object_type = obj_set
            .and_then(|os| os.get("objectType").and_then(|v| v.as_str()))
            .or_else(|| {
                obj_set
                    .and_then(|os| os.get("objectSet"))
                    .and_then(|nested| nested.get("objectType"))
                    .and_then(|v| v.as_str())
            });
        match object_type {
            Some(ot)
                if !DEVICE_ONLY_TYPES.contains(&ot)
                    && ALLOWED_LOOPBACK_OBJECT_TYPES.contains(&ot) =>
            {
                if ot == "SpiritAuditRecord" {
                    let where_clause = obj_set
                        .and_then(|os| os.get("where"))
                        .or_else(|| {
                            obj_set
                                .and_then(|os| os.get("objectSet"))
                                .and_then(|nested| nested.get("where"))
                        });
                    if !where_clause.is_some_and(where_enforces_device_only_false) {
                        return Err(GateViolation::new(
                            "DEVICE_ONLY_SYNC_FORBIDDEN",
                            "SpiritAuditRecord ObjectSet loopback queries strictly require where deviceOnlyFlag == false (G2).",
                        ));
                    }
                }
            }
            _ => {
                return Err(GateViolation::new(
                    "DEVICE_ONLY_SYNC_FORBIDDEN",
                    "ObjectSet query target is missing or not in the allowed shared metadata types (G2).",
                ));
            }
        }
    }

    if segments.get(4).copied() == Some("actions") {
        if let Some(&action_name) = segments.get(5) {
            if DEVICE_ONLY_ACTIONS.contains(&action_name)
                || !ALLOWED_LOOPBACK_ACTIONS.contains(&action_name)
            {
                return Err(GateViolation::new(
                    "DEVICE_ONLY_SYNC_FORBIDDEN",
                    format!("Action '{action_name}' is blocked from loopback egress (G2)."),
                ));
            }
            if action_name == "record-spirit-audit" || action_name == "recordSpiritAudit" {
                let params = body.and_then(|b| b.get("parameters")).and_then(|p| p.as_object());
                let flag_is_false =
                    params.and_then(|p| p.get("deviceOnlyFlag")) == Some(&Value::Bool(false));
                let action_api_name = params
                    .and_then(|p| p.get("actionApiName"))
                    .and_then(|v| v.as_str())
                    .map(str::trim)
                    .unwrap_or("");
                if !flag_is_false
                    || action_api_name.is_empty()
                    || DEVICE_ONLY_ACTIONS.contains(&action_api_name)
                    || !ALLOWED_LOOPBACK_ACTIONS.contains(&action_api_name)
                {
                    return Err(GateViolation::new(
                        "DEVICE_ONLY_SYNC_FORBIDDEN",
                        "SpiritAuditRecord loopback sync strictly requires deviceOnlyFlag == false and a shared non-personal actionApiName (G2).",
                    ));
                }
            }
        }
    }

    if DEVICE_ONLY_TYPES.iter().any(|t| path_only.contains(t))
        || DEVICE_ONLY_ACTIONS.iter().any(|a| path_only.contains(a))
        || body.is_some_and(value_references_device_only)
    {
        return Err(GateViolation::new(
            "DEVICE_ONLY_SYNC_FORBIDDEN",
            "Personal observations, Spirit nodes/snapshots, domestic places, imprints, and attunement contexts are strictly device-only (G2).",
        ));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn enforces_g2_g3_g8_g10_and_loopback_gates() {
        assert_eq!(
            validate_loopback_url("https://evil.example.com")
                .unwrap_err()
                .code,
            "NON_LOOPBACK_ENDPOINT"
        );
        assert!(validate_loopback_url("http://127.0.0.1:8788").is_ok());
        assert!(validate_loopback_url("http://[::1]:8788").is_ok());

        assert_eq!(
            validate_non_diagnostic_text("あなたはうつ病ですと診断します")
                .unwrap_err()
                .code,
            "DIAGNOSIS_BOUNDARY_BLOCKED"
        );
        assert!(validate_non_diagnostic_text("家には思い出がつく、spirit が残りやすい").is_ok());

        assert_eq!(
            validate_epistemic_boundary("超常現象を証明したモデル")
                .unwrap_err()
                .code,
            "EPISTEMIC_OVERCLAIM_BLOCKED"
        );

        assert_eq!(
            validate_no_cohort_comparison(&serde_json::json!({ "cohortPercentile": 88 }))
                .unwrap_err()
                .code,
            "COHORT_COMPARISON_FORBIDDEN"
        );

        assert_eq!(
            validate_non_device_only_request(
                "/api/v2/ontologies/ri.test/objects/DomesticPlace",
                None
            )
            .unwrap_err()
            .code,
            "DEVICE_ONLY_SYNC_FORBIDDEN"
        );
        assert_eq!(
            validate_non_device_only_request(
                "/api/v2/ontologies/ri.test/actions/record-spirit-audit/apply",
                Some(&serde_json::json!({ "parameters": { "deviceOnlyFlag": true } }))
            )
            .unwrap_err()
            .code,
            "DEVICE_ONLY_SYNC_FORBIDDEN"
        );
        assert!(validate_non_device_only_request(
            "/api/v2/ontologies/ri.test/objects/SpiritResearchStage",
            None
        )
        .is_ok());

        assert_eq!(
            validate_non_device_only_request(
                "/api/v2/ontologies/ri.test/actions/validate-wellbecoming-export/apply",
                Some(&serde_json::json!({ "parameters": { "assessmentId": "assess:day-110-synth" } }))
            )
            .unwrap_err()
            .code,
            "DEVICE_ONLY_SYNC_FORBIDDEN"
        );
        assert_eq!(
            validate_non_device_only_request(
                "/api/v2/ontologies/ri.test/actions/record-spirit-audit/apply",
                Some(&serde_json::json!({ "parameters": { "actionApiName": "upsert-research-stage" } }))
            )
            .unwrap_err()
            .code,
            "DEVICE_ONLY_SYNC_FORBIDDEN"
        );
        assert_eq!(
            validate_non_device_only_request(
                "/api/v2/ontologies/ri.test/actions/record-spirit-audit/apply",
                Some(&serde_json::json!({ "parameters": { "deviceOnlyFlag": false, "actionApiName": "record-personal-observation" } }))
            )
            .unwrap_err()
            .code,
            "DEVICE_ONLY_SYNC_FORBIDDEN"
        );
        assert!(validate_non_device_only_request(
            "/api/v2/ontologies/ri.test/actions/record-spirit-audit/apply",
            Some(&serde_json::json!({ "parameters": { "deviceOnlyFlag": false, "actionApiName": "upsert-research-stage" } }))
        )
        .is_ok());
        assert_eq!(
            validate_non_device_only_request(
                "/api/v2/ontologies/ri.test/objects/SpiritAuditRecord",
                None
            )
            .unwrap_err()
            .code,
            "DEVICE_ONLY_SYNC_FORBIDDEN"
        );
        assert!(validate_non_device_only_request(
            "/api/v2/ontologies/ri.test/objectSets/loadObjects",
            Some(&serde_json::json!({
                "objectSet": {
                    "type": "base",
                    "objectType": "SpiritAuditRecord",
                    "where": { "type": "eq", "field": "deviceOnlyFlag", "value": false }
                }
            }))
        )
        .is_ok());
    }
}
