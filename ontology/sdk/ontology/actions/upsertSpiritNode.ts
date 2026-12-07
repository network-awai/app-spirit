import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace upsertSpiritNode {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    deviceOnlyFlag: {
      displayName: 'DeviceOnlyFlag';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    eigenE2: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    eigenE3: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    eigenE4: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    emotionVectorJson: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    fixedAnchor: {
      displayName: 'DeviceOnlyFlag';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    label: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    nodeId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    nodeKind: {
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
    posX: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    posY: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    posZ: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    reactionTimeMs: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    surprisalEnergy: {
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
  };

  /**
   * Add or update an anchor, word, or memory node in the personal Emotion-Kernel manifold.
   */
  export interface Params {
    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly eigenE2?: ActionParam.PrimitiveType<'double'> | null;

    readonly eigenE3?: ActionParam.PrimitiveType<'double'> | null;

    readonly eigenE4?: ActionParam.PrimitiveType<'double'> | null;

    readonly emotionVectorJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly fixedAnchor?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly label?: ActionParam.PrimitiveType<'string'> | null;

    readonly nodeId?: ActionParam.PrimitiveType<'string'> | null;

    readonly nodeKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly placeId?: ActionParam.PrimitiveType<'string'> | null;

    readonly posX?: ActionParam.PrimitiveType<'double'> | null;

    readonly posY?: ActionParam.PrimitiveType<'double'> | null;

    readonly posZ?: ActionParam.PrimitiveType<'double'> | null;

    readonly reactionTimeMs?: ActionParam.PrimitiveType<'integer'> | null;

    readonly surprisalEnergy?: ActionParam.PrimitiveType<'double'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Add or update an anchor, word, or memory node in the personal Emotion-Kernel manifold.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: upsertSpiritNode.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<upsertSpiritNode.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Add or update an anchor, word, or memory node in the personal Emotion-Kernel manifold.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"double">} [eigenE2]
 * @param {ActionParam.PrimitiveType<"double">} [eigenE3]
 * @param {ActionParam.PrimitiveType<"double">} [eigenE4]
 * @param {ActionParam.PrimitiveType<"string">} [emotionVectorJson]
 * @param {ActionParam.PrimitiveType<"boolean">} [fixedAnchor]
 * @param {ActionParam.PrimitiveType<"string">} [label]
 * @param {ActionParam.PrimitiveType<"string">} [nodeId]
 * @param {ActionParam.PrimitiveType<"string">} [nodeKind]
 * @param {ActionParam.PrimitiveType<"string">} [placeId]
 * @param {ActionParam.PrimitiveType<"double">} [posX]
 * @param {ActionParam.PrimitiveType<"double">} [posY]
 * @param {ActionParam.PrimitiveType<"double">} [posZ]
 * @param {ActionParam.PrimitiveType<"integer">} [reactionTimeMs]
 * @param {ActionParam.PrimitiveType<"double">} [surprisalEnergy]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface upsertSpiritNode extends ActionDefinition<upsertSpiritNode.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'upsertSpiritNode';
    description: 'Add or update an anchor, word, or memory node in the personal Emotion-Kernel manifold.';
    displayName: 'Upsert Spirit Node';
    modifiedEntities: {
      SpiritNode: {
        created: true;
        modified: false;
      };
    };
    parameters: upsertSpiritNode.ParamsDefinition;
    rid: 'ri.action.upsert-spirit-node';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'upsert-spirit-node';

    signatures: upsertSpiritNode.Signatures;
  };
  apiName: 'upsertSpiritNode';
  type: 'action';
  unsanitizedApiName: 'upsert-spirit-node';
  osdkMetadata: typeof $osdkMetadata;
}

export const upsertSpiritNode: upsertSpiritNode = {
  apiName: 'upsertSpiritNode',
  type: 'action',
  unsanitizedApiName: 'upsert-spirit-node',
  osdkMetadata: $osdkMetadata,
};
