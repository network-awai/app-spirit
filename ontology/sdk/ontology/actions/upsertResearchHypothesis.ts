import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace upsertResearchHypothesis {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    claimText: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    epistemicStatus: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    falsificationCondition: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    hypothesisId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    measurementProxy: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    primarySources: {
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
   * Record a structured hypothesis with primary citations and explicit falsification condition.
   */
  export interface Params {
    readonly claimText?: ActionParam.PrimitiveType<'string'> | null;

    readonly epistemicStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly falsificationCondition?: ActionParam.PrimitiveType<'string'> | null;

    readonly hypothesisId?: ActionParam.PrimitiveType<'string'> | null;

    readonly measurementProxy?: ActionParam.PrimitiveType<'string'> | null;

    readonly primarySources?: ActionParam.PrimitiveType<'string'> | null;

    readonly stageId?: ActionParam.PrimitiveType<'string'> | null;

    readonly title?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a structured hypothesis with primary citations and explicit falsification condition.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: upsertResearchHypothesis.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<upsertResearchHypothesis.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a structured hypothesis with primary citations and explicit falsification condition.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [claimText]
 * @param {ActionParam.PrimitiveType<"string">} [epistemicStatus]
 * @param {ActionParam.PrimitiveType<"string">} [falsificationCondition]
 * @param {ActionParam.PrimitiveType<"string">} [hypothesisId]
 * @param {ActionParam.PrimitiveType<"string">} [measurementProxy]
 * @param {ActionParam.PrimitiveType<"string">} [primarySources]
 * @param {ActionParam.PrimitiveType<"string">} [stageId]
 * @param {ActionParam.PrimitiveType<"string">} [title]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface upsertResearchHypothesis extends ActionDefinition<upsertResearchHypothesis.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'upsertResearchHypothesis';
    description: 'Record a structured hypothesis with primary citations and explicit falsification condition.';
    displayName: 'Upsert Research Hypothesis';
    modifiedEntities: {
      SpiritResearchHypothesis: {
        created: true;
        modified: false;
      };
    };
    parameters: upsertResearchHypothesis.ParamsDefinition;
    rid: 'ri.action.upsert-research-hypothesis';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'upsert-research-hypothesis';

    signatures: upsertResearchHypothesis.Signatures;
  };
  apiName: 'upsertResearchHypothesis';
  type: 'action';
  unsanitizedApiName: 'upsert-research-hypothesis';
  osdkMetadata: typeof $osdkMetadata;
}

export const upsertResearchHypothesis: upsertResearchHypothesis = {
  apiName: 'upsertResearchHypothesis',
  type: 'action',
  unsanitizedApiName: 'upsert-research-hypothesis',
  osdkMetadata: $osdkMetadata,
};
