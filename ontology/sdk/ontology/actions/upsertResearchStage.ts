import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace upsertResearchStage {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    epistemicCategory: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    linearRef: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    stageCode: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    stageId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    status: {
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
    title: {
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
   * Record or update a Spirit in Physics / RIPO research stage definition.
   */
  export interface Params {
    readonly epistemicCategory?: ActionParam.PrimitiveType<'string'> | null;

    readonly linearRef?: ActionParam.PrimitiveType<'string'> | null;

    readonly stageCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly stageId?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly summary?: ActionParam.PrimitiveType<'string'> | null;

    readonly title?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record or update a Spirit in Physics / RIPO research stage definition.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: upsertResearchStage.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<upsertResearchStage.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record or update a Spirit in Physics / RIPO research stage definition.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [epistemicCategory]
 * @param {ActionParam.PrimitiveType<"string">} [linearRef]
 * @param {ActionParam.PrimitiveType<"string">} [stageCode]
 * @param {ActionParam.PrimitiveType<"string">} [stageId]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"string">} [summary]
 * @param {ActionParam.PrimitiveType<"string">} [title]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface upsertResearchStage extends ActionDefinition<upsertResearchStage.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'upsertResearchStage';
    description: 'Record or update a Spirit in Physics / RIPO research stage definition.';
    displayName: 'Upsert Research Stage';
    modifiedEntities: {
      SpiritResearchStage: {
        created: true;
        modified: false;
      };
    };
    parameters: upsertResearchStage.ParamsDefinition;
    rid: 'ri.action.upsert-research-stage';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'upsert-research-stage';

    signatures: upsertResearchStage.Signatures;
  };
  apiName: 'upsertResearchStage';
  type: 'action';
  unsanitizedApiName: 'upsert-research-stage';
  osdkMetadata: typeof $osdkMetadata;
}

export const upsertResearchStage: upsertResearchStage = {
  apiName: 'upsertResearchStage',
  type: 'action',
  unsanitizedApiName: 'upsert-research-stage',
  osdkMetadata: $osdkMetadata,
};
