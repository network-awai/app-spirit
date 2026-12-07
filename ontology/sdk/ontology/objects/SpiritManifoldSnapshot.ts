import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { PlaceResonanceLinkRecord } from './PlaceResonanceLinkRecord.js';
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

export namespace SpiritManifoldSnapshot {
  export type PropertyKeys =
    | 'coherenceIndex'
    | 'computedAt'
    | 'deviceOnlyFlag'
    | 'edgeCount'
    | 'edgesJson'
    | 'eigenvaluesJson'
    | 'modelStatus'
    | 'nodeCount'
    | 'participationRatio'
    | 'selfDeltaDistance'
    | 'sigmaEff'
    | 'sigmaUi'
    | 'snapshotId'
    | 'spectralGap'
    | 'tensegrityStress'
    | 'title'
    | 'windowEndDay';

  export interface Links {
    readonly attunementContexts: WellbecomingAttunementContext.ObjectSet;
    readonly resonances: PlaceResonanceLinkRecord.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly coherenceIndex: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly computedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DeviceOnlyFlag'
     */
    readonly deviceOnlyFlag: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly edgeCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly edgesJson: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly eigenvaluesJson: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly modelStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly nodeCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly participationRatio: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly selfDeltaDistance: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly sigmaEff: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly sigmaUi: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly snapshotId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly spectralGap: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly tensegrityStress: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly title: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly windowEndDay: $PropType['integer'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SpiritManifoldSnapshot, SpiritManifoldSnapshot.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SpiritManifoldSnapshot.Props = keyof SpiritManifoldSnapshot.Props,
  > = $Osdk.Instance<SpiritManifoldSnapshot, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SpiritManifoldSnapshot.Props = keyof SpiritManifoldSnapshot.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SpiritManifoldSnapshot extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SpiritManifoldSnapshot';
  primaryKeyApiName: 'snapshotId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SpiritManifoldSnapshot.ObjectSet;
    props: SpiritManifoldSnapshot.Props;
    linksType: SpiritManifoldSnapshot.Links;
    strictProps: SpiritManifoldSnapshot.StrictProps;
    requiredProps: 'snapshotId';
    apiName: 'SpiritManifoldSnapshot';
    description: 'Computed Spirit-in-Physics snapshot: RBF kernel sigmaEff, normalized Graph Laplacian eigenvalues, spectral gap, participation ratio, unilateral tensegrity stress, and delta-vs-self.';
    displayName: 'Spirit Manifold Snapshot';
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
      resonances: $ObjectMetadata.Link<PlaceResonanceLinkRecord, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'snapshotId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      coherenceIndex: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      computedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DeviceOnlyFlag'
       */
      deviceOnlyFlag: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      edgeCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      edgesJson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      eigenvaluesJson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      modelStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      nodeCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      participationRatio: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      selfDeltaDistance: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      sigmaEff: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      sigmaUi: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      snapshotId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      spectralGap: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      tensegrityStress: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      title: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      windowEndDay: $PropertyDef<'integer', 'nullable', 'single'>;
    };
    rid: 'ri.SpiritManifoldSnapshot';
    status: 'ACTIVE';
    titleProperty: 'title';
    type: 'object';
    visibility: undefined;
  };
}

export const SpiritManifoldSnapshot = {
  type: 'object',
  apiName: 'SpiritManifoldSnapshot',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'snapshotId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SpiritManifoldSnapshot',
  },
} satisfies SpiritManifoldSnapshot & { internalDoNotUseMetadata: { rid: string } } as SpiritManifoldSnapshot;
