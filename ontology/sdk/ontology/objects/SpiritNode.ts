import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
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

export namespace SpiritNode {
  export type PropertyKeys =
    | 'deviceOnlyFlag'
    | 'eigenE2'
    | 'eigenE3'
    | 'eigenE4'
    | 'emotionVectorJson'
    | 'fixedAnchor'
    | 'label'
    | 'nodeId'
    | 'nodeKind'
    | 'placeId'
    | 'posX'
    | 'posY'
    | 'posZ'
    | 'reactionTimeMs'
    | 'surprisalEnergy'
    | 'updatedAt';

  export interface Links {
    readonly place: $SingleLinkAccessor<DomesticPlace>;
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
    readonly eigenE2: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly eigenE3: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly eigenE4: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly emotionVectorJson: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DeviceOnlyFlag'
     */
    readonly fixedAnchor: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly label: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly nodeId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly nodeKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly placeId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly posX: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly posY: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly posZ: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DayIndex'
     */
    readonly reactionTimeMs: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SurprisalEnergy'
     */
    readonly surprisalEnergy: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SpiritNode, SpiritNode.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SpiritNode.Props = keyof SpiritNode.Props,
  > = $Osdk.Instance<SpiritNode, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SpiritNode.Props = keyof SpiritNode.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SpiritNode extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SpiritNode';
  primaryKeyApiName: 'nodeId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SpiritNode.ObjectSet;
    props: SpiritNode.Props;
    linksType: SpiritNode.Links;
    strictProps: SpiritNode.StrictProps;
    requiredProps: 'nodeId';
    apiName: 'SpiritNode';
    description: 'Node in the Emotion-Kernel Tensegrity 3D manifold (emotion anchor, word-association stimulus, or domestic memory anchor) with 10D emotion weights and surprisal energy.';
    displayName: 'Spirit Node';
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
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'nodeId';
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
      eigenE2: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      eigenE3: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      eigenE4: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      emotionVectorJson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DeviceOnlyFlag'
       */
      fixedAnchor: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      label: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      nodeId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      nodeKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      placeId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      posX: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      posY: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      posZ: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DayIndex'
       */
      reactionTimeMs: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SurprisalEnergy'
       */
      surprisalEnergy: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.SpiritNode';
    status: 'ACTIVE';
    titleProperty: 'label';
    type: 'object';
    visibility: undefined;
  };
}

export const SpiritNode = {
  type: 'object',
  apiName: 'SpiritNode',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'nodeId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SpiritNode',
  },
} satisfies SpiritNode & { internalDoNotUseMetadata: { rid: string } } as SpiritNode;
