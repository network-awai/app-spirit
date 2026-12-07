import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { WellbecomingAttunementContext } from './WellbecomingAttunementContext.js';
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

export namespace WellbecomingWindowAssessment {
  export type PropertyKeys =
    | 'assessedAt'
    | 'assessmentId'
    | 'attestationCid'
    | 'confirmedDirection'
    | 'deviceOnlyFlag'
    | 'dimensionResultsJson'
    | 'encryptedPayloadCid'
    | 'exportPseudonymDid'
    | 'localIndexMilli'
    | 'pendingCount'
    | 'pendingDirection'
    | 'rawDirection'
    | 'usableDimensionsCount'
    | 'windowEndDay'
    | 'worstDimensionKey';

  export interface Links {
    readonly attunementContexts: WellbecomingAttunementContext.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly assessedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly assessmentId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly attestationCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly confirmedDirection: $PropType['string'] | undefined;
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
    readonly dimensionResultsJson: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly encryptedPayloadCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly exportPseudonymDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly localIndexMilli: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly pendingCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly pendingDirection: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly rawDirection: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly usableDimensionsCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly windowEndDay: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly worstDimensionKey: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<WellbecomingWindowAssessment, WellbecomingWindowAssessment.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WellbecomingWindowAssessment.Props = keyof WellbecomingWindowAssessment.Props,
  > = $Osdk.Instance<WellbecomingWindowAssessment, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WellbecomingWindowAssessment.Props = keyof WellbecomingWindowAssessment.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface WellbecomingWindowAssessment extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'WellbecomingWindowAssessment';
  primaryKeyApiName: 'assessmentId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: WellbecomingWindowAssessment.ObjectSet;
    props: WellbecomingWindowAssessment.Props;
    linksType: WellbecomingWindowAssessment.Links;
    strictProps: WellbecomingWindowAssessment.StrictProps;
    requiredProps: 'assessmentId';
    apiName: 'WellbecomingWindowAssessment';
    description: 'Exact ADR 2611071400 self-referenced window assessment (14d vs 90d median/MAD milli-z, worst-side direction, asymmetric hysteresis, strict 5-field export contract).';
    displayName: 'Well-becoming Window Assessment';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      attunementContexts: $ObjectMetadata.Link<WellbecomingAttunementContext, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'assessmentId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      assessedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      assessmentId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      attestationCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      confirmedDirection: $PropertyDef<'string', 'nullable', 'single'>;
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
      dimensionResultsJson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      encryptedPayloadCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      exportPseudonymDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      localIndexMilli: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      pendingCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      pendingDirection: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      rawDirection: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      usableDimensionsCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      windowEndDay: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      worstDimensionKey: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.WellbecomingWindowAssessment';
    status: 'ACTIVE';
    titleProperty: 'confirmedDirection';
    type: 'object';
    visibility: undefined;
  };
}

export const WellbecomingWindowAssessment = {
  type: 'object',
  apiName: 'WellbecomingWindowAssessment',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'assessmentId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.WellbecomingWindowAssessment',
  },
} satisfies WellbecomingWindowAssessment & {
  internalDoNotUseMetadata: { rid: string };
} as WellbecomingWindowAssessment;
