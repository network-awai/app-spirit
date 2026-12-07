import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { PlaceMemoryImprint } from '../objects/PlaceMemoryImprint.js';

export namespace revisitPlaceMemoryImprint {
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
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<PlaceMemoryImprint>;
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
   * Update revisit count, retention strength, or gentle sensory reframing on an existing imprint.
   */
  export interface Params {
    readonly decayFactorLambda?: ActionParam.PrimitiveType<'double'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly dominantEmotionKey?: ActionParam.PrimitiveType<'string'> | null;

    readonly emotionalChargePermille?: ActionParam.PrimitiveType<'integer'> | null;

    readonly epistemicNote?: ActionParam.PrimitiveType<'string'> | null;

    readonly lastRevisitedDay?: ActionParam.PrimitiveType<'integer'> | null;

    readonly memorySummary?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<PlaceMemoryImprint>;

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
     * Update revisit count, retention strength, or gentle sensory reframing on an existing imprint.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: revisitPlaceMemoryImprint.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<revisitPlaceMemoryImprint.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Update revisit count, retention strength, or gentle sensory reframing on an existing imprint.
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
 * @param {ActionParam.PrimitiveType<"integer">} [lastRevisitedDay]
 * @param {ActionParam.PrimitiveType<"string">} [memorySummary]
 * @param {ActionParam.ObjectType<PlaceMemoryImprint>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [placeId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"double">} [retentionStrength]
 * @param {ActionParam.PrimitiveType<"integer">} [revisitCount]
 * @param {ActionParam.PrimitiveType<"string">} [sensoryAnchorCue]
 * @param {ActionParam.PrimitiveType<"string">} [title]
 * @param {ActionParam.PrimitiveType<"string">} [valencePolarity]
 */
export interface revisitPlaceMemoryImprint extends ActionDefinition<revisitPlaceMemoryImprint.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'revisitPlaceMemoryImprint';
    description: 'Update revisit count, retention strength, or gentle sensory reframing on an existing imprint.';
    displayName: 'Revisit Place Memory Imprint';
    modifiedEntities: {
      PlaceMemoryImprint: {
        created: false;
        modified: true;
      };
    };
    parameters: revisitPlaceMemoryImprint.ParamsDefinition;
    rid: 'ri.action.revisit-place-memory-imprint';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'revisit-place-memory-imprint';

    signatures: revisitPlaceMemoryImprint.Signatures;
  };
  apiName: 'revisitPlaceMemoryImprint';
  type: 'action';
  unsanitizedApiName: 'revisit-place-memory-imprint';
  osdkMetadata: typeof $osdkMetadata;
}

export const revisitPlaceMemoryImprint: revisitPlaceMemoryImprint = {
  apiName: 'revisitPlaceMemoryImprint',
  type: 'action',
  unsanitizedApiName: 'revisit-place-memory-imprint',
  osdkMetadata: $osdkMetadata,
};
