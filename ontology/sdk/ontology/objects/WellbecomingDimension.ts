import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { PersonalObservation } from './PersonalObservation.js';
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

export namespace WellbecomingDimension {
  export type PropertyKeys =
    | 'adrAxisMapping'
    | 'description'
    | 'dimensionId'
    | 'dimensionKey'
    | 'displayName'
    | 'displayNameJa'
    | 'nonSummationCaution'
    | 'proxyAvailability'
    | 'taxonomySource'
    | 'updatedAt';

  export interface Links {
    readonly attunementContexts: WellbecomingAttunementContext.ObjectSet;
    readonly observations: PersonalObservation.ObjectSet;
    readonly resonances: PlaceResonanceLinkRecord.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly adrAxisMapping: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly description: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly dimensionId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly dimensionKey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly displayName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly displayNameJa: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly nonSummationCaution: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly proxyAvailability: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageId'
     */
    readonly taxonomySource: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<WellbecomingDimension, WellbecomingDimension.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WellbecomingDimension.Props = keyof WellbecomingDimension.Props,
  > = $Osdk.Instance<WellbecomingDimension, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WellbecomingDimension.Props = keyof WellbecomingDimension.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface WellbecomingDimension extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'WellbecomingDimension';
  primaryKeyApiName: 'dimensionId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: WellbecomingDimension.ObjectSet;
    props: WellbecomingDimension.Props;
    linksType: WellbecomingDimension.Links;
    strictProps: WellbecomingDimension.StrictProps;
    requiredProps: 'dimensionId';
    apiName: 'WellbecomingDimension';
    description: 'Owner-confirmed SAMHSA/Swarbrick 8 wellness dimensions (JUN-1346) mapped cleanly to ADR 2611071400 personal axes with PMID 39497530 non-summation caution.';
    displayName: 'Well-becoming Dimension';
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
      observations: $ObjectMetadata.Link<PersonalObservation, true>;
      resonances: $ObjectMetadata.Link<PlaceResonanceLinkRecord, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'dimensionId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      adrAxisMapping: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      description: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      dimensionId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      dimensionKey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      displayName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      displayNameJa: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      nonSummationCaution: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      proxyAvailability: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageId'
       */
      taxonomySource: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.WellbecomingDimension';
    status: 'ACTIVE';
    titleProperty: 'displayName';
    type: 'object';
    visibility: undefined;
  };
}

export const WellbecomingDimension = {
  type: 'object',
  apiName: 'WellbecomingDimension',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'dimensionId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.WellbecomingDimension',
  },
} satisfies WellbecomingDimension & { internalDoNotUseMetadata: { rid: string } } as WellbecomingDimension;
