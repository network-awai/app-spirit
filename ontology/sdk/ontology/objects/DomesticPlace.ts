import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { PersonalObservation } from './PersonalObservation.js';
import type { PlaceMemoryImprint } from './PlaceMemoryImprint.js';
import type { SpiritNode } from './SpiritNode.js';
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

export namespace DomesticPlace {
  export type PropertyKeys =
    | 'deviceOnlyFlag'
    | 'memoryDensityIndex'
    | 'name'
    | 'occupancyYears'
    | 'ontologicalAxiomRef'
    | 'persistenceHalfLifeDays'
    | 'physicalSubstrateNotes'
    | 'placeId'
    | 'placeKind'
    | 'spiritPersistenceScore'
    | 'updatedAt'
    | 'wellbecomingImpact';

  export interface Links {
    readonly attunementContexts: WellbecomingAttunementContext.ObjectSet;
    readonly memoryImprints: PlaceMemoryImprint.ObjectSet;
    readonly observations: PersonalObservation.ObjectSet;
    readonly resonances: PlaceResonanceLinkRecord.ObjectSet;
    readonly spiritNodes: SpiritNode.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'DeviceOnlyFlag'
     */
    readonly deviceOnlyFlag: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly memoryDensityIndex: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly name: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly occupancyYears: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly ontologicalAxiomRef: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly persistenceHalfLifeDays: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly physicalSubstrateNotes: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly placeId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly placeKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly spiritPersistenceScore: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly wellbecomingImpact: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<DomesticPlace, DomesticPlace.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DomesticPlace.Props = keyof DomesticPlace.Props,
  > = $Osdk.Instance<DomesticPlace, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof DomesticPlace.Props = keyof DomesticPlace.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface DomesticPlace extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'DomesticPlace';
  primaryKeyApiName: 'placeId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: DomesticPlace.ObjectSet;
    props: DomesticPlace.Props;
    linksType: DomesticPlace.Links;
    strictProps: DomesticPlace.StrictProps;
    requiredProps: 'placeId';
    apiName: 'DomesticPlace';
    description: '家には思い出がつく、spirit が残りやすい — Design axiom & provisional model hypothesis: a lived-in domestic space is modeled as providing low-turnover physical substrates (geometry, lighting, acoustics, worn objects, and spatial routines) that serve as externalized memory anchors. In RIPO (Relational Informational Process Ontology) and Spirit in Physics, repeated co-occurrence between spatial landmarks and affective/physiological states is hypothesized to correspond to smaller exponential decay parameters (lambdaPerDay) and more persistent attractors in the Emotion-Kernel Tensegrity manifold.';
    displayName: 'Domestic Place';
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
      memoryImprints: $ObjectMetadata.Link<PlaceMemoryImprint, true>;
      observations: $ObjectMetadata.Link<PersonalObservation, true>;
      resonances: $ObjectMetadata.Link<PlaceResonanceLinkRecord, true>;
      spiritNodes: $ObjectMetadata.Link<SpiritNode, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'placeId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'DeviceOnlyFlag'
       */
      deviceOnlyFlag: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      memoryDensityIndex: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      occupancyYears: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      ontologicalAxiomRef: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      persistenceHalfLifeDays: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      physicalSubstrateNotes: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      placeId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      placeKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      spiritPersistenceScore: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      wellbecomingImpact: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.DomesticPlace';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const DomesticPlace = {
  type: 'object',
  apiName: 'DomesticPlace',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'placeId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.DomesticPlace',
  },
} satisfies DomesticPlace & { internalDoNotUseMetadata: { rid: string } } as DomesticPlace;
