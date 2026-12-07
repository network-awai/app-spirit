import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { WellbecomingDimension } from './WellbecomingDimension.js';
import type { DomesticPlace } from './DomesticPlace.js';
import type { PlaceMemoryImprint } from './PlaceMemoryImprint.js';
import type { SpiritManifoldSnapshot } from './SpiritManifoldSnapshot.js';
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

export namespace PlaceResonanceLinkRecord {
  export type PropertyKeys =
    | 'attunementDirection'
    | 'couplingStrength'
    | 'deviceOnlyFlag'
    | 'dimensionId'
    | 'imprintId'
    | 'placeId'
    | 'resonanceId'
    | 'snapshotId'
    | 'summary'
    | 'updatedAt';

  export interface Links {
    readonly dimension: $SingleLinkAccessor<WellbecomingDimension>;
    readonly imprint: $SingleLinkAccessor<PlaceMemoryImprint>;
    readonly place: $SingleLinkAccessor<DomesticPlace>;
    readonly snapshot: $SingleLinkAccessor<SpiritManifoldSnapshot>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly attunementDirection: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly couplingStrength: $PropType['double'] | undefined;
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
    readonly imprintId: $PropType['string'] | undefined;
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
    readonly resonanceId: $PropType['string'];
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
    readonly summary: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PlaceResonanceLinkRecord, PlaceResonanceLinkRecord.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PlaceResonanceLinkRecord.Props = keyof PlaceResonanceLinkRecord.Props,
  > = $Osdk.Instance<PlaceResonanceLinkRecord, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PlaceResonanceLinkRecord.Props = keyof PlaceResonanceLinkRecord.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PlaceResonanceLinkRecord extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PlaceResonanceLinkRecord';
  primaryKeyApiName: 'resonanceId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PlaceResonanceLinkRecord.ObjectSet;
    props: PlaceResonanceLinkRecord.Props;
    linksType: PlaceResonanceLinkRecord.Links;
    strictProps: PlaceResonanceLinkRecord.StrictProps;
    requiredProps: 'resonanceId';
    apiName: 'PlaceResonanceLinkRecord';
    description: 'Explicit relational bridge linking a DomesticPlace and PlaceMemoryImprint to a SpiritManifoldSnapshot and WellbecomingDimension.';
    displayName: 'Place Resonance Link Record';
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
      imprint: $ObjectMetadata.Link<PlaceMemoryImprint, false>;
      place: $ObjectMetadata.Link<DomesticPlace, false>;
      snapshot: $ObjectMetadata.Link<SpiritManifoldSnapshot, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'resonanceId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      attunementDirection: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      couplingStrength: $PropertyDef<'double', 'nullable', 'single'>;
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
      imprintId: $PropertyDef<'string', 'nullable', 'single'>;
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
      resonanceId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
      summary: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.PlaceResonanceLinkRecord';
    status: 'ACTIVE';
    titleProperty: 'summary';
    type: 'object';
    visibility: undefined;
  };
}

export const PlaceResonanceLinkRecord = {
  type: 'object',
  apiName: 'PlaceResonanceLinkRecord',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'resonanceId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.PlaceResonanceLinkRecord',
  },
} satisfies PlaceResonanceLinkRecord & { internalDoNotUseMetadata: { rid: string } } as PlaceResonanceLinkRecord;
