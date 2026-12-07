import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordPlaceMemoryImprint {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    decayFactorLambda: {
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
    dominantEmotionKey: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    emotionalChargePermille: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    epistemicNote: {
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
    lastRevisitedDay: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    memorySummary: {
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
    recordedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    retentionStrength: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    revisitCount: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    sensoryAnchorCue: {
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
    valencePolarity: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * 家には思い出がつく、spirit が残りやすい — Anchor a sensory/emotional memory imprint to a DomesticPlace.
   */
  export interface Params {
    readonly decayFactorLambda?: ActionParam.PrimitiveType<'double'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly dominantEmotionKey?: ActionParam.PrimitiveType<'string'> | null;

    readonly emotionalChargePermille?: ActionParam.PrimitiveType<'integer'> | null;

    readonly epistemicNote?: ActionParam.PrimitiveType<'string'> | null;

    readonly imprintId?: ActionParam.PrimitiveType<'string'> | null;

    readonly lastRevisitedDay?: ActionParam.PrimitiveType<'integer'> | null;

    readonly memorySummary?: ActionParam.PrimitiveType<'string'> | null;

    readonly placeId?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly retentionStrength?: ActionParam.PrimitiveType<'double'> | null;

    readonly revisitCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly sensoryAnchorCue?: ActionParam.PrimitiveType<'string'> | null;

    readonly title?: ActionParam.PrimitiveType<'string'> | null;

    readonly valencePolarity?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * 家には思い出がつく、spirit が残りやすい — Anchor a sensory/emotional memory imprint to a DomesticPlace.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordPlaceMemoryImprint.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordPlaceMemoryImprint.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * 家には思い出がつく、spirit が残りやすい — Anchor a sensory/emotional memory imprint to a DomesticPlace.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"double">} [decayFactorLambda]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"string">} [dominantEmotionKey]
 * @param {ActionParam.PrimitiveType<"integer">} [emotionalChargePermille]
 * @param {ActionParam.PrimitiveType<"string">} [epistemicNote]
 * @param {ActionParam.PrimitiveType<"string">} [imprintId]
 * @param {ActionParam.PrimitiveType<"integer">} [lastRevisitedDay]
 * @param {ActionParam.PrimitiveType<"string">} [memorySummary]
 * @param {ActionParam.PrimitiveType<"string">} [placeId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"double">} [retentionStrength]
 * @param {ActionParam.PrimitiveType<"integer">} [revisitCount]
 * @param {ActionParam.PrimitiveType<"string">} [sensoryAnchorCue]
 * @param {ActionParam.PrimitiveType<"string">} [title]
 * @param {ActionParam.PrimitiveType<"string">} [valencePolarity]
 */
export interface recordPlaceMemoryImprint extends ActionDefinition<recordPlaceMemoryImprint.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordPlaceMemoryImprint';
    description: '家には思い出がつく、spirit が残りやすい — Anchor a sensory/emotional memory imprint to a DomesticPlace.';
    displayName: 'Record Place Memory Imprint';
    modifiedEntities: {
      PlaceMemoryImprint: {
        created: true;
        modified: false;
      };
    };
    parameters: recordPlaceMemoryImprint.ParamsDefinition;
    rid: 'ri.action.record-place-memory-imprint';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-place-memory-imprint';

    signatures: recordPlaceMemoryImprint.Signatures;
  };
  apiName: 'recordPlaceMemoryImprint';
  type: 'action';
  unsanitizedApiName: 'record-place-memory-imprint';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordPlaceMemoryImprint: recordPlaceMemoryImprint = {
  apiName: 'recordPlaceMemoryImprint',
  type: 'action',
  unsanitizedApiName: 'record-place-memory-imprint',
  osdkMetadata: $osdkMetadata,
};
