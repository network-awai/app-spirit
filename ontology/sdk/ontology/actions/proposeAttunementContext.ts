import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace proposeAttunementContext {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    allowedUseCategory: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    assessmentId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    contextId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    contextSummary: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    deviceOnlyFlag: {
      displayName: 'DeviceOnlyFlag';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    epistemicDisclaimer: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    guidanceMode: {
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
    regulationPreviewJson: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sensoryLoadBound: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    snapshotId: {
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
    stopRulesCsv: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    suggestedPractice: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    targetDimensionId: {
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
   * Create a non-diagnostic OSDK attunement context connecting Spirit state, well-becoming delta, and place.
   */
  export interface Params {
    readonly allowedUseCategory?: ActionParam.PrimitiveType<'string'> | null;

    readonly assessmentId?: ActionParam.PrimitiveType<'string'> | null;

    readonly contextId?: ActionParam.PrimitiveType<'string'> | null;

    readonly contextSummary?: ActionParam.PrimitiveType<'string'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly epistemicDisclaimer?: ActionParam.PrimitiveType<'string'> | null;

    readonly guidanceMode?: ActionParam.PrimitiveType<'string'> | null;

    readonly placeId?: ActionParam.PrimitiveType<'string'> | null;

    readonly regulationPreviewJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly sensoryLoadBound?: ActionParam.PrimitiveType<'double'> | null;

    readonly snapshotId?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly stopRulesCsv?: ActionParam.PrimitiveType<'string'> | null;

    readonly suggestedPractice?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetDimensionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly title?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a non-diagnostic OSDK attunement context connecting Spirit state, well-becoming delta, and place.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: proposeAttunementContext.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<proposeAttunementContext.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a non-diagnostic OSDK attunement context connecting Spirit state, well-becoming delta, and place.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [allowedUseCategory]
 * @param {ActionParam.PrimitiveType<"string">} [assessmentId]
 * @param {ActionParam.PrimitiveType<"string">} [contextId]
 * @param {ActionParam.PrimitiveType<"string">} [contextSummary]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"string">} [epistemicDisclaimer]
 * @param {ActionParam.PrimitiveType<"string">} [guidanceMode]
 * @param {ActionParam.PrimitiveType<"string">} [placeId]
 * @param {ActionParam.PrimitiveType<"string">} [regulationPreviewJson]
 * @param {ActionParam.PrimitiveType<"double">} [sensoryLoadBound]
 * @param {ActionParam.PrimitiveType<"string">} [snapshotId]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"string">} [stopRulesCsv]
 * @param {ActionParam.PrimitiveType<"string">} [suggestedPractice]
 * @param {ActionParam.PrimitiveType<"string">} [targetDimensionId]
 * @param {ActionParam.PrimitiveType<"string">} [title]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface proposeAttunementContext extends ActionDefinition<proposeAttunementContext.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'proposeAttunementContext';
    description: 'Create a non-diagnostic OSDK attunement context connecting Spirit state, well-becoming delta, and place.';
    displayName: 'Propose Attunement Context';
    modifiedEntities: {
      WellbecomingAttunementContext: {
        created: true;
        modified: false;
      };
    };
    parameters: proposeAttunementContext.ParamsDefinition;
    rid: 'ri.action.propose-attunement-context';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'propose-attunement-context';

    signatures: proposeAttunementContext.Signatures;
  };
  apiName: 'proposeAttunementContext';
  type: 'action';
  unsanitizedApiName: 'propose-attunement-context';
  osdkMetadata: typeof $osdkMetadata;
}

export const proposeAttunementContext: proposeAttunementContext = {
  apiName: 'proposeAttunementContext',
  type: 'action',
  unsanitizedApiName: 'propose-attunement-context',
  osdkMetadata: $osdkMetadata,
};
