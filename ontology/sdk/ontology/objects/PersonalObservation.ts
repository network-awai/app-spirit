import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { WellbecomingDimension } from './WellbecomingDimension.js';
import type { DomesticPlace } from './DomesticPlace.js';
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

export namespace PersonalObservation {
  export type PropertyKeys =
    | 'agencyPermille'
    | 'arousalPermille'
    | 'calmPermille'
    | 'coherencePermille'
    | 'connectednessPermille'
    | 'dayIndex'
    | 'deviceOnlyFlag'
    | 'dimensionId'
    | 'note'
    | 'observationId'
    | 'placeId'
    | 'recordedAt'
    | 'sourceKind'
    | 'valencePermille'
    | 'valuePermille';

  export interface Links {
    readonly dimension: $SingleLinkAccessor<WellbecomingDimension>;
    readonly place: $SingleLinkAccessor<DomesticPlace>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly agencyPermille: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly arousalPermille: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly calmPermille: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly coherencePermille: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly connectednessPermille: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly dayIndex: $PropType['integer'] | undefined;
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
    readonly dimensionId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly note: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly observationId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly placeId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly sourceKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly valencePermille: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly valuePermille: $PropType['integer'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PersonalObservation, PersonalObservation.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PersonalObservation.Props = keyof PersonalObservation.Props,
  > = $Osdk.Instance<PersonalObservation, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PersonalObservation.Props = keyof PersonalObservation.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PersonalObservation extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PersonalObservation';
  primaryKeyApiName: 'observationId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PersonalObservation.ObjectSet;
    props: PersonalObservation.Props;
    linksType: PersonalObservation.Links;
    strictProps: PersonalObservation.StrictProps;
    requiredProps: 'observationId';
    apiName: 'PersonalObservation';
    description: "Device-only self-referenced well-becoming observation in permille (0..1000) and optional 6-axis regulation state. Never leaves the person's device (G2/G8).";
    displayName: 'Personal Observation';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      dimension: $ObjectMetadata.Link<WellbecomingDimension, false>;
      place: $ObjectMetadata.Link<DomesticPlace, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'observationId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      agencyPermille: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      arousalPermille: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      calmPermille: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      coherencePermille: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      connectednessPermille: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      dayIndex: $PropertyDef<'integer', 'nullable', 'single'>;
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
      dimensionId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      note: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      observationId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      placeId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      sourceKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      valencePermille: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      valuePermille: $PropertyDef<'integer', 'nullable', 'single'>;
    };
    rid: 'ri.PersonalObservation';
    status: 'ACTIVE';
    titleProperty: 'dimensionId';
    type: 'object';
    visibility: undefined;
  };
}

export const PersonalObservation = {
  type: 'object',
  apiName: 'PersonalObservation',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'observationId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.PersonalObservation',
  },
} satisfies PersonalObservation & { internalDoNotUseMetadata: { rid: string } } as PersonalObservation;
