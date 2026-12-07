import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { WellbecomingAttunementContext } from '../objects/WellbecomingAttunementContext.js';

export namespace updateAttunementContextStatus {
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
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<WellbecomingAttunementContext>;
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
   * Activate, pause, complete, or immediately stop an attunement context.
   */
  export interface Params {
    readonly allowedUseCategory?: ActionParam.PrimitiveType<'string'> | null;

    readonly assessmentId?: ActionParam.PrimitiveType<'string'> | null;

    readonly contextSummary?: ActionParam.PrimitiveType<'string'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly epistemicDisclaimer?: ActionParam.PrimitiveType<'string'> | null;

    readonly guidanceMode?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<WellbecomingAttunementContext>;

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
     * Activate, pause, complete, or immediately stop an attunement context.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateAttunementContextStatus.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateAttunementContextStatus.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Activate, pause, complete, or immediately stop an attunement context.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [allowedUseCategory]
 * @param {ActionParam.PrimitiveType<"string">} [assessmentId]
 * @param {ActionParam.PrimitiveType<"string">} [contextSummary]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"string">} [epistemicDisclaimer]
 * @param {ActionParam.PrimitiveType<"string">} [guidanceMode]
 * @param {ActionParam.ObjectType<WellbecomingAttunementContext>} objectToModifyParameter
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
export interface updateAttunementContextStatus extends ActionDefinition<updateAttunementContextStatus.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateAttunementContextStatus';
    description: 'Activate, pause, complete, or immediately stop an attunement context.';
    displayName: 'Update Attunement Context Status';
    modifiedEntities: {
      WellbecomingAttunementContext: {
        created: false;
        modified: true;
      };
    };
    parameters: updateAttunementContextStatus.ParamsDefinition;
    rid: 'ri.action.update-attunement-context-status';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-attunement-context-status';

    signatures: updateAttunementContextStatus.Signatures;
  };
  apiName: 'updateAttunementContextStatus';
  type: 'action';
  unsanitizedApiName: 'update-attunement-context-status';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateAttunementContextStatus: updateAttunementContextStatus = {
  apiName: 'updateAttunementContextStatus',
  type: 'action',
  unsanitizedApiName: 'update-attunement-context-status',
  osdkMetadata: $osdkMetadata,
};
