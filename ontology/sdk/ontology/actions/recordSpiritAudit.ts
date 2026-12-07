import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordSpiritAudit {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actionApiName: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    actorId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    actorKind: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    auditId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    deviceOnlyFlag: {
      displayName: 'DeviceOnlyFlag';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    operationId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    receiptDigestSha256: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    recordedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    route: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    summary: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    targetObjectId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    verdict: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Append a non-PII audit entry documenting action execution and epistemic/privacy gate verdicts.
   */
  export interface Params {
    readonly actionApiName?: ActionParam.PrimitiveType<'string'> | null;

    readonly actorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly actorKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly auditId?: ActionParam.PrimitiveType<'string'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly operationId?: ActionParam.PrimitiveType<'string'> | null;

    readonly receiptDigestSha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly route?: ActionParam.PrimitiveType<'string'> | null;

    readonly summary?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetObjectId?: ActionParam.PrimitiveType<'string'> | null;

    readonly verdict?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Append a non-PII audit entry documenting action execution and epistemic/privacy gate verdicts.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordSpiritAudit.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordSpiritAudit.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Append a non-PII audit entry documenting action execution and epistemic/privacy gate verdicts.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [actionApiName]
 * @param {ActionParam.PrimitiveType<"string">} [actorId]
 * @param {ActionParam.PrimitiveType<"string">} [actorKind]
 * @param {ActionParam.PrimitiveType<"string">} [auditId]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"string">} [operationId]
 * @param {ActionParam.PrimitiveType<"string">} [receiptDigestSha256]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"string">} [route]
 * @param {ActionParam.PrimitiveType<"string">} [summary]
 * @param {ActionParam.PrimitiveType<"string">} [targetObjectId]
 * @param {ActionParam.PrimitiveType<"string">} [verdict]
 */
export interface recordSpiritAudit extends ActionDefinition<recordSpiritAudit.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordSpiritAudit';
    description: 'Append a non-PII audit entry documenting action execution and epistemic/privacy gate verdicts.';
    displayName: 'Record Spirit Audit';
    modifiedEntities: {
      SpiritAuditRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: recordSpiritAudit.ParamsDefinition;
    rid: 'ri.action.record-spirit-audit';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-spirit-audit';

    signatures: recordSpiritAudit.Signatures;
  };
  apiName: 'recordSpiritAudit';
  type: 'action';
  unsanitizedApiName: 'record-spirit-audit';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordSpiritAudit: recordSpiritAudit = {
  apiName: 'recordSpiritAudit',
  type: 'action',
  unsanitizedApiName: 'record-spirit-audit',
  osdkMetadata: $osdkMetadata,
};
