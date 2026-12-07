import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace computeWellbecomingAssessment {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    assessedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    assessmentId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    attestationCid: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    confirmedDirection: {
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
    dimensionResultsJson: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    encryptedPayloadCid: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    exportPseudonymDid: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    localIndexMilli: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    pendingCount: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    pendingDirection: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    rawDirection: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    usableDimensionsCount: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    windowEndDay: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    worstDimensionKey: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Run the exact ADR 2611071400 self-referenced milli-z assessment on device-only observations.
   */
  export interface Params {
    readonly assessedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly assessmentId?: ActionParam.PrimitiveType<'string'> | null;

    readonly attestationCid?: ActionParam.PrimitiveType<'string'> | null;

    readonly confirmedDirection?: ActionParam.PrimitiveType<'string'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly dimensionResultsJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly encryptedPayloadCid?: ActionParam.PrimitiveType<'string'> | null;

    readonly exportPseudonymDid?: ActionParam.PrimitiveType<'string'> | null;

    readonly localIndexMilli?: ActionParam.PrimitiveType<'integer'> | null;

    readonly pendingCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly pendingDirection?: ActionParam.PrimitiveType<'string'> | null;

    readonly rawDirection?: ActionParam.PrimitiveType<'string'> | null;

    readonly usableDimensionsCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly windowEndDay?: ActionParam.PrimitiveType<'integer'> | null;

    readonly worstDimensionKey?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Run the exact ADR 2611071400 self-referenced milli-z assessment on device-only observations.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: computeWellbecomingAssessment.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<computeWellbecomingAssessment.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Run the exact ADR 2611071400 self-referenced milli-z assessment on device-only observations.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} [assessedAt]
 * @param {ActionParam.PrimitiveType<"string">} [assessmentId]
 * @param {ActionParam.PrimitiveType<"string">} [attestationCid]
 * @param {ActionParam.PrimitiveType<"string">} [confirmedDirection]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"string">} [dimensionResultsJson]
 * @param {ActionParam.PrimitiveType<"string">} [encryptedPayloadCid]
 * @param {ActionParam.PrimitiveType<"string">} [exportPseudonymDid]
 * @param {ActionParam.PrimitiveType<"integer">} [localIndexMilli]
 * @param {ActionParam.PrimitiveType<"integer">} [pendingCount]
 * @param {ActionParam.PrimitiveType<"string">} [pendingDirection]
 * @param {ActionParam.PrimitiveType<"string">} [rawDirection]
 * @param {ActionParam.PrimitiveType<"integer">} [usableDimensionsCount]
 * @param {ActionParam.PrimitiveType<"integer">} [windowEndDay]
 * @param {ActionParam.PrimitiveType<"string">} [worstDimensionKey]
 */
export interface computeWellbecomingAssessment extends ActionDefinition<computeWellbecomingAssessment.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'computeWellbecomingAssessment';
    description: 'Run the exact ADR 2611071400 self-referenced milli-z assessment on device-only observations.';
    displayName: 'Compute Well-becoming Assessment';
    modifiedEntities: {
      WellbecomingWindowAssessment: {
        created: true;
        modified: false;
      };
    };
    parameters: computeWellbecomingAssessment.ParamsDefinition;
    rid: 'ri.action.compute-wellbecoming-assessment';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'compute-wellbecoming-assessment';

    signatures: computeWellbecomingAssessment.Signatures;
  };
  apiName: 'computeWellbecomingAssessment';
  type: 'action';
  unsanitizedApiName: 'compute-wellbecoming-assessment';
  osdkMetadata: typeof $osdkMetadata;
}

export const computeWellbecomingAssessment: computeWellbecomingAssessment = {
  apiName: 'computeWellbecomingAssessment',
  type: 'action',
  unsanitizedApiName: 'compute-wellbecoming-assessment',
  osdkMetadata: $osdkMetadata,
};
