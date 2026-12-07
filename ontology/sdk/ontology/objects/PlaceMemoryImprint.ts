import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { DomesticPlace } from './DomesticPlace.js';
import type { PlaceResonanceLinkRecord } from './PlaceResonanceLinkRecord.js';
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

export namespace PlaceMemoryImprint {
  export type PropertyKeys =
    | 'decayFactorLambda'
    | 'deviceOnlyFlag'
    | 'dominantEmotionKey'
    | 'emotionalChargePermille'
    | 'epistemicNote'
    | 'imprintId'
    | 'lastRevisitedDay'
    | 'memorySummary'
    | 'placeId'
    | 'recordedAt'
    | 'retentionStrength'
    | 'revisitCount'
    | 'sensoryAnchorCue'
    | 'title'
    | 'valencePolarity';

  export interface Links {
    readonly place: $SingleLinkAccessor<DomesticPlace>;
    readonly resonances: PlaceResonanceLinkRecord.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly decayFactorLambda: $PropType['double'] | undefined;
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
    readonly dominantEmotionKey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly emotionalChargePermille: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly epistemicNote: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly imprintId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly lastRevisitedDay: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly memorySummary: $PropType['string'] | undefined;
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
     *   display name: 'SurprisalEnergy'
     */
    readonly retentionStrength: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly revisitCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly sensoryAnchorCue: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly title: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly valencePolarity: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PlaceMemoryImprint, PlaceMemoryImprint.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PlaceMemoryImprint.Props = keyof PlaceMemoryImprint.Props,
  > = $Osdk.Instance<PlaceMemoryImprint, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PlaceMemoryImprint.Props = keyof PlaceMemoryImprint.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PlaceMemoryImprint extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PlaceMemoryImprint';
  primaryKeyApiName: 'imprintId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PlaceMemoryImprint.ObjectSet;
    props: PlaceMemoryImprint.Props;
    linksType: PlaceMemoryImprint.Links;
    strictProps: PlaceMemoryImprint.StrictProps;
    requiredProps: 'imprintId';
    apiName: 'PlaceMemoryImprint';
    description: '家には思い出がつく、spirit が残りやすい — Non-diagnostic & anti-pseudoscience boundary (G3/G10): Separates the owner design axiom from empirical hypotheses (H1-H3). All parameter ranges (e.g. provisional 180-1825 days vs 7-30 days) are uncalibrated model assumptions. Makes no claim of supernatural entities, independent conscious agents, clinical diagnosis, or cohort comparison (G8).';
    displayName: 'Place Memory Imprint';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      place: $ObjectMetadata.Link<DomesticPlace, false>;
      resonances: $ObjectMetadata.Link<PlaceResonanceLinkRecord, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'imprintId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      decayFactorLambda: $PropertyDef<'double', 'nullable', 'single'>;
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
      dominantEmotionKey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      emotionalChargePermille: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      epistemicNote: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      imprintId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      lastRevisitedDay: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      memorySummary: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'SurprisalEnergy'
       */
      retentionStrength: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      revisitCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      sensoryAnchorCue: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      title: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      valencePolarity: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.PlaceMemoryImprint';
    status: 'ACTIVE';
    titleProperty: 'title';
    type: 'object';
    visibility: undefined;
  };
}

export const PlaceMemoryImprint = {
  type: 'object',
  apiName: 'PlaceMemoryImprint',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'imprintId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.PlaceMemoryImprint',
  },
} satisfies PlaceMemoryImprint & { internalDoNotUseMetadata: { rid: string } } as PlaceMemoryImprint;
