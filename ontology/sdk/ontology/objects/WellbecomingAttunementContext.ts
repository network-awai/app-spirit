import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { WellbecomingDimension } from './WellbecomingDimension.js';
import type { DomesticPlace } from './DomesticPlace.js';
import type { SpiritManifoldSnapshot } from './SpiritManifoldSnapshot.js';
import type { WellbecomingWindowAssessment } from './WellbecomingWindowAssessment.js';
import type { SpiritAuditRecord } from './SpiritAuditRecord.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace WellbecomingAttunementContext {
  export type PropertyKeys =
    | 'allowedUseCategory'
    | 'assessmentId'
    | 'contextId'
    | 'contextSummary'
    | 'deviceOnlyFlag'
    | 'epistemicDisclaimer'
    | 'guidanceMode'
    | 'placeId'
    | 'regulationPreviewJson'
    | 'sensoryLoadBound'
    | 'snapshotId'
    | 'status'
    | 'stopRulesCsv'
    | 'suggestedPractice'
    | 'targetDimensionId'
    | 'title'
    | 'updatedAt';

  export interface Links {
    readonly assessment: $SingleLinkAccessor<WellbecomingWindowAssessment>;
    readonly auditRecords: SpiritAuditRecord.ObjectSet;
    readonly place: $SingleLinkAccessor<DomesticPlace>;
    readonly snapshot: $SingleLinkAccessor<SpiritManifoldSnapshot>;
    readonly targetDimension: $SingleLinkAccessor<WellbecomingDimension>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly allowedUseCategory: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly assessmentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly contextId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly contextSummary: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DeviceOnlyFlag'
     */
    readonly deviceOnlyFlag: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly epistemicDisclaimer: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly guidanceMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly placeId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly regulationPreviewJson: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly sensoryLoadBound: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly snapshotId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly stopRulesCsv: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly suggestedPractice: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly targetDimensionId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly title: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<
    WellbecomingAttunementContext,
    WellbecomingAttunementContext.ObjectSet
  > {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WellbecomingAttunementContext.Props = keyof WellbecomingAttunementContext.Props,
  > = $Osdk.Instance<WellbecomingAttunementContext, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WellbecomingAttunementContext.Props = keyof WellbecomingAttunementContext.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface WellbecomingAttunementContext extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'WellbecomingAttunementContext';
  primaryKeyApiName: 'contextId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: WellbecomingAttunementContext.ObjectSet;
    props: WellbecomingAttunementContext.Props;
    linksType: WellbecomingAttunementContext.Links;
    strictProps: WellbecomingAttunementContext.StrictProps;
    requiredProps: 'contextId';
    apiName: 'WellbecomingAttunementContext';
    description: 'Non-diagnostic OSDK context integrating Spirit manifold state, self-referenced well-becoming trajectory, and domestic memory cues to gently attune the user within ADR 2610271940 bounds.';
    displayName: 'Well-becoming Attunement Context';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      assessment: $ObjectMetadata.Link<WellbecomingWindowAssessment, false>;
      auditRecords: $ObjectMetadata.Link<SpiritAuditRecord, true>;
      place: $ObjectMetadata.Link<DomesticPlace, false>;
      snapshot: $ObjectMetadata.Link<SpiritManifoldSnapshot, false>;
      targetDimension: $ObjectMetadata.Link<WellbecomingDimension, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'contextId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      allowedUseCategory: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      assessmentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      contextId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      contextSummary: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DeviceOnlyFlag'
       */
      deviceOnlyFlag: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      epistemicDisclaimer: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      guidanceMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      placeId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      regulationPreviewJson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      sensoryLoadBound: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      snapshotId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      stopRulesCsv: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      suggestedPractice: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      targetDimensionId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      title: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.WellbecomingAttunementContext';
    status: 'ACTIVE';
    titleProperty: 'title';
    type: 'object';
    visibility: undefined;
  };
}

export const WellbecomingAttunementContext = {
  type: 'object',
  apiName: 'WellbecomingAttunementContext',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'contextId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.WellbecomingAttunementContext',
  },
} satisfies WellbecomingAttunementContext & {
  internalDoNotUseMetadata: { rid: string };
} as WellbecomingAttunementContext;
