import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { WellbecomingWindowAssessment } from '../objects/WellbecomingWindowAssessment.js';

export namespace validateWellbecomingExport {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    assessedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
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
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<WellbecomingWindowAssessment>;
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
   * Verify the strict 5-field G8 non-comparative encrypted-CID export contract.
   */
  export interface Params {
    readonly assessedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly attestationCid?: ActionParam.PrimitiveType<'string'> | null;

    readonly confirmedDirection?: ActionParam.PrimitiveType<'string'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly dimensionResultsJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly encryptedPayloadCid?: ActionParam.PrimitiveType<'string'> | null;

    readonly exportPseudonymDid?: ActionParam.PrimitiveType<'string'> | null;

    readonly localIndexMilli?: ActionParam.PrimitiveType<'integer'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<WellbecomingWindowAssessment>;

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
     * Verify the strict 5-field G8 non-comparative encrypted-CID export contract.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: validateWellbecomingExport.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<validateWellbecomingExport.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Verify the strict 5-field G8 non-comparative encrypted-CID export contract.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} [assessedAt]
 * @param {ActionParam.PrimitiveType<"string">} [attestationCid]
 * @param {ActionParam.PrimitiveType<"string">} [confirmedDirection]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"string">} [dimensionResultsJson]
 * @param {ActionParam.PrimitiveType<"string">} [encryptedPayloadCid]
 * @param {ActionParam.PrimitiveType<"string">} [exportPseudonymDid]
 * @param {ActionParam.PrimitiveType<"integer">} [localIndexMilli]
 * @param {ActionParam.ObjectType<WellbecomingWindowAssessment>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"integer">} [pendingCount]
 * @param {ActionParam.PrimitiveType<"string">} [pendingDirection]
 * @param {ActionParam.PrimitiveType<"string">} [rawDirection]
 * @param {ActionParam.PrimitiveType<"integer">} [usableDimensionsCount]
 * @param {ActionParam.PrimitiveType<"integer">} [windowEndDay]
 * @param {ActionParam.PrimitiveType<"string">} [worstDimensionKey]
 */
export interface validateWellbecomingExport extends ActionDefinition<validateWellbecomingExport.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'validateWellbecomingExport';
    description: 'Verify the strict 5-field G8 non-comparative encrypted-CID export contract.';
    displayName: 'Validate Well-becoming Export';
    modifiedEntities: {
      WellbecomingWindowAssessment: {
        created: false;
        modified: true;
      };
    };
    parameters: validateWellbecomingExport.ParamsDefinition;
    rid: 'ri.action.validate-wellbecoming-export';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'validate-wellbecoming-export';

    signatures: validateWellbecomingExport.Signatures;
  };
  apiName: 'validateWellbecomingExport';
  type: 'action';
  unsanitizedApiName: 'validate-wellbecoming-export';
  osdkMetadata: typeof $osdkMetadata;
}

export const validateWellbecomingExport: validateWellbecomingExport = {
  apiName: 'validateWellbecomingExport',
  type: 'action',
  unsanitizedApiName: 'validate-wellbecoming-export',
  osdkMetadata: $osdkMetadata,
};
