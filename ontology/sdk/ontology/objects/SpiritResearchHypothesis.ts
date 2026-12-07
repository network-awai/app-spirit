import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SpiritResearchStage } from './SpiritResearchStage.js';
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

export namespace SpiritResearchHypothesis {
  export type PropertyKeys =
    | 'claimText'
    | 'epistemicStatus'
    | 'falsificationCondition'
    | 'hypothesisId'
    | 'measurementProxy'
    | 'primarySources'
    | 'stageId'
    | 'title'
    | 'updatedAt';

  export interface Links {
    readonly stage: $SingleLinkAccessor<SpiritResearchStage>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly claimText: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly epistemicStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly falsificationCondition: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly hypothesisId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly measurementProxy: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly primarySources: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly stageId: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<SpiritResearchHypothesis, SpiritResearchHypothesis.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SpiritResearchHypothesis.Props = keyof SpiritResearchHypothesis.Props,
  > = $Osdk.Instance<SpiritResearchHypothesis, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SpiritResearchHypothesis.Props = keyof SpiritResearchHypothesis.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SpiritResearchHypothesis extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SpiritResearchHypothesis';
  primaryKeyApiName: 'hypothesisId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SpiritResearchHypothesis.ObjectSet;
    props: SpiritResearchHypothesis.Props;
    linksType: SpiritResearchHypothesis.Links;
    strictProps: SpiritResearchHypothesis.StrictProps;
    requiredProps: 'hypothesisId';
    apiName: 'SpiritResearchHypothesis';
    description: 'Structured research hypothesis with primary citations, explicit measurement proxy, epistemic status, and falsification condition.';
    displayName: 'Spirit Research Hypothesis';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      stage: $ObjectMetadata.Link<SpiritResearchStage, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'hypothesisId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      claimText: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      epistemicStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      falsificationCondition: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      hypothesisId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      measurementProxy: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      primarySources: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      stageId: $PropertyDef<'string', 'nullable', 'single'>;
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
    rid: 'ri.SpiritResearchHypothesis';
    status: 'ACTIVE';
    titleProperty: 'title';
    type: 'object';
    visibility: undefined;
  };
}

export const SpiritResearchHypothesis = {
  type: 'object',
  apiName: 'SpiritResearchHypothesis',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'hypothesisId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SpiritResearchHypothesis',
  },
} satisfies SpiritResearchHypothesis & { internalDoNotUseMetadata: { rid: string } } as SpiritResearchHypothesis;
