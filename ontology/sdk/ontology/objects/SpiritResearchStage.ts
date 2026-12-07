import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SpiritResearchHypothesis } from './SpiritResearchHypothesis.js';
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

export namespace SpiritResearchStage {
  export type PropertyKeys =
    'epistemicCategory' | 'linearRef' | 'stageCode' | 'stageId' | 'status' | 'summary' | 'title' | 'updatedAt';

  export interface Links {
    readonly hypotheses: SpiritResearchHypothesis.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly epistemicCategory: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly linearRef: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly stageCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly stageId: $PropType['string'];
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
    readonly summary: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<SpiritResearchStage, SpiritResearchStage.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SpiritResearchStage.Props = keyof SpiritResearchStage.Props,
  > = $Osdk.Instance<SpiritResearchStage, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SpiritResearchStage.Props = keyof SpiritResearchStage.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SpiritResearchStage extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SpiritResearchStage';
  primaryKeyApiName: 'stageId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SpiritResearchStage.ObjectSet;
    props: SpiritResearchStage.Props;
    linksType: SpiritResearchStage.Links;
    strictProps: SpiritResearchStage.StrictProps;
    requiredProps: 'stageId';
    apiName: 'SpiritResearchStage';
    description: 'Research program stage (Stage 0-4, RIPO bridge, Home Memory & Spirit Persistence) separating definitions, hypotheses, and verified evidence.';
    displayName: 'Spirit Research Stage';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      hypotheses: $ObjectMetadata.Link<SpiritResearchHypothesis, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'stageId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      epistemicCategory: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      linearRef: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      stageCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      stageId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
      summary: $PropertyDef<'string', 'nullable', 'single'>;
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
    rid: 'ri.SpiritResearchStage';
    status: 'ACTIVE';
    titleProperty: 'title';
    type: 'object';
    visibility: undefined;
  };
}

export const SpiritResearchStage = {
  type: 'object',
  apiName: 'SpiritResearchStage',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'stageId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SpiritResearchStage',
  },
} satisfies SpiritResearchStage & { internalDoNotUseMetadata: { rid: string } } as SpiritResearchStage;
