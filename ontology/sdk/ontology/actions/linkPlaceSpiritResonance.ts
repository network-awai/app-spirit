import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace linkPlaceSpiritResonance {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    attunementDirection: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    couplingStrength: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    deviceOnlyFlag: {
      displayName: 'DeviceOnlyFlag';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    dimensionId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    imprintId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    placeId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    resonanceId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    snapshotId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    summary: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
  };

  /**
   * Bind a DomesticPlace and PlaceMemoryImprint to a SpiritManifoldSnapshot and WellbecomingDimension.
   */
  export interface Params {
    readonly attunementDirection?: ActionParam.PrimitiveType<'string'> | null;

    readonly couplingStrength?: ActionParam.PrimitiveType<'double'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly dimensionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly imprintId?: ActionParam.PrimitiveType<'string'> | null;

    readonly placeId?: ActionParam.PrimitiveType<'string'> | null;

    readonly resonanceId?: ActionParam.PrimitiveType<'string'> | null;

    readonly snapshotId?: ActionParam.PrimitiveType<'string'> | null;

    readonly summary?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Bind a DomesticPlace and PlaceMemoryImprint to a SpiritManifoldSnapshot and WellbecomingDimension.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: linkPlaceSpiritResonance.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<linkPlaceSpiritResonance.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Bind a DomesticPlace and PlaceMemoryImprint to a SpiritManifoldSnapshot and WellbecomingDimension.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [attunementDirection]
 * @param {ActionParam.PrimitiveType<"double">} [couplingStrength]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"string">} [dimensionId]
 * @param {ActionParam.PrimitiveType<"string">} [imprintId]
 * @param {ActionParam.PrimitiveType<"string">} [placeId]
 * @param {ActionParam.PrimitiveType<"string">} [resonanceId]
 * @param {ActionParam.PrimitiveType<"string">} [snapshotId]
 * @param {ActionParam.PrimitiveType<"string">} [summary]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface linkPlaceSpiritResonance extends ActionDefinition<linkPlaceSpiritResonance.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'linkPlaceSpiritResonance';
    description: 'Bind a DomesticPlace and PlaceMemoryImprint to a SpiritManifoldSnapshot and WellbecomingDimension.';
    displayName: 'Link Place Spirit Resonance';
    modifiedEntities: {
      PlaceResonanceLinkRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: linkPlaceSpiritResonance.ParamsDefinition;
    rid: 'ri.action.link-place-spirit-resonance';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'link-place-spirit-resonance';

    signatures: linkPlaceSpiritResonance.Signatures;
  };
  apiName: 'linkPlaceSpiritResonance';
  type: 'action';
  unsanitizedApiName: 'link-place-spirit-resonance';
  osdkMetadata: typeof $osdkMetadata;
}

export const linkPlaceSpiritResonance: linkPlaceSpiritResonance = {
  apiName: 'linkPlaceSpiritResonance',
  type: 'action',
  unsanitizedApiName: 'link-place-spirit-resonance',
  osdkMetadata: $osdkMetadata,
};
