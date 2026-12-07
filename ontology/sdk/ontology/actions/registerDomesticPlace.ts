import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerDomesticPlace {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    deviceOnlyFlag: {
      displayName: 'DeviceOnlyFlag';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    memoryDensityIndex: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    name: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    occupancyYears: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    ontologicalAxiomRef: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    persistenceHalfLifeDays: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    physicalSubstrateNotes: {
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
    placeKind: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    spiritPersistenceScore: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    wellbecomingImpact: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * 家には思い出がつく、spirit が残りやすい — Register a home or lived-in space with persistence parameters.
   */
  export interface Params {
    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly memoryDensityIndex?: ActionParam.PrimitiveType<'double'> | null;

    readonly name?: ActionParam.PrimitiveType<'string'> | null;

    readonly occupancyYears?: ActionParam.PrimitiveType<'double'> | null;

    readonly ontologicalAxiomRef?: ActionParam.PrimitiveType<'string'> | null;

    readonly persistenceHalfLifeDays?: ActionParam.PrimitiveType<'integer'> | null;

    readonly physicalSubstrateNotes?: ActionParam.PrimitiveType<'string'> | null;

    readonly placeId?: ActionParam.PrimitiveType<'string'> | null;

    readonly placeKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly spiritPersistenceScore?: ActionParam.PrimitiveType<'double'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly wellbecomingImpact?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * 家には思い出がつく、spirit が残りやすい — Register a home or lived-in space with persistence parameters.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerDomesticPlace.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerDomesticPlace.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * 家には思い出がつく、spirit が残りやすい — Register a home or lived-in space with persistence parameters.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"double">} [memoryDensityIndex]
 * @param {ActionParam.PrimitiveType<"string">} [name]
 * @param {ActionParam.PrimitiveType<"double">} [occupancyYears]
 * @param {ActionParam.PrimitiveType<"string">} [ontologicalAxiomRef]
 * @param {ActionParam.PrimitiveType<"integer">} [persistenceHalfLifeDays]
 * @param {ActionParam.PrimitiveType<"string">} [physicalSubstrateNotes]
 * @param {ActionParam.PrimitiveType<"string">} [placeId]
 * @param {ActionParam.PrimitiveType<"string">} [placeKind]
 * @param {ActionParam.PrimitiveType<"double">} [spiritPersistenceScore]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} [wellbecomingImpact]
 */
export interface registerDomesticPlace extends ActionDefinition<registerDomesticPlace.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerDomesticPlace';
    description: '家には思い出がつく、spirit が残りやすい — Register a home or lived-in space with persistence parameters.';
    displayName: 'Register Domestic Place';
    modifiedEntities: {
      DomesticPlace: {
        created: true;
        modified: false;
      };
    };
    parameters: registerDomesticPlace.ParamsDefinition;
    rid: 'ri.action.register-domestic-place';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-domestic-place';

    signatures: registerDomesticPlace.Signatures;
  };
  apiName: 'registerDomesticPlace';
  type: 'action';
  unsanitizedApiName: 'register-domestic-place';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerDomesticPlace: registerDomesticPlace = {
  apiName: 'registerDomesticPlace',
  type: 'action',
  unsanitizedApiName: 'register-domestic-place',
  osdkMetadata: $osdkMetadata,
};
