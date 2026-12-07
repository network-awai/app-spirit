import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace computeSpiritManifoldSnapshot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    coherenceIndex: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    computedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    deviceOnlyFlag: {
      displayName: 'DeviceOnlyFlag';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    edgeCount: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    edgesJson: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    eigenvaluesJson: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    modelStatus: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    nodeCount: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    participationRatio: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    selfDeltaDistance: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    sigmaEff: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    sigmaUi: {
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
    spectralGap: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    tensegrityStress: {
      displayName: 'SurprisalEnergy';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    title: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    windowEndDay: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
  };

  /**
   * Compute RBF affinity, Graph Laplacian spectral embedding, tensegrity positions, and self-delta.
   */
  export interface Params {
    readonly coherenceIndex?: ActionParam.PrimitiveType<'double'> | null;

    readonly computedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly edgeCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly edgesJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly eigenvaluesJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly modelStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly nodeCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly participationRatio?: ActionParam.PrimitiveType<'double'> | null;

    readonly selfDeltaDistance?: ActionParam.PrimitiveType<'double'> | null;

    readonly sigmaEff?: ActionParam.PrimitiveType<'double'> | null;

    readonly sigmaUi?: ActionParam.PrimitiveType<'double'> | null;

    readonly snapshotId?: ActionParam.PrimitiveType<'string'> | null;

    readonly spectralGap?: ActionParam.PrimitiveType<'double'> | null;

    readonly tensegrityStress?: ActionParam.PrimitiveType<'double'> | null;

    readonly title?: ActionParam.PrimitiveType<'string'> | null;

    readonly windowEndDay?: ActionParam.PrimitiveType<'integer'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Compute RBF affinity, Graph Laplacian spectral embedding, tensegrity positions, and self-delta.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: computeSpiritManifoldSnapshot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<computeSpiritManifoldSnapshot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Compute RBF affinity, Graph Laplacian spectral embedding, tensegrity positions, and self-delta.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"double">} [coherenceIndex]
 * @param {ActionParam.PrimitiveType<"timestamp">} [computedAt]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"integer">} [edgeCount]
 * @param {ActionParam.PrimitiveType<"string">} [edgesJson]
 * @param {ActionParam.PrimitiveType<"string">} [eigenvaluesJson]
 * @param {ActionParam.PrimitiveType<"string">} [modelStatus]
 * @param {ActionParam.PrimitiveType<"integer">} [nodeCount]
 * @param {ActionParam.PrimitiveType<"double">} [participationRatio]
 * @param {ActionParam.PrimitiveType<"double">} [selfDeltaDistance]
 * @param {ActionParam.PrimitiveType<"double">} [sigmaEff]
 * @param {ActionParam.PrimitiveType<"double">} [sigmaUi]
 * @param {ActionParam.PrimitiveType<"string">} [snapshotId]
 * @param {ActionParam.PrimitiveType<"double">} [spectralGap]
 * @param {ActionParam.PrimitiveType<"double">} [tensegrityStress]
 * @param {ActionParam.PrimitiveType<"string">} [title]
 * @param {ActionParam.PrimitiveType<"integer">} [windowEndDay]
 */
export interface computeSpiritManifoldSnapshot extends ActionDefinition<computeSpiritManifoldSnapshot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'computeSpiritManifoldSnapshot';
    description: 'Compute RBF affinity, Graph Laplacian spectral embedding, tensegrity positions, and self-delta.';
    displayName: 'Compute Spirit Manifold Snapshot';
    modifiedEntities: {
      SpiritManifoldSnapshot: {
        created: true;
        modified: false;
      };
    };
    parameters: computeSpiritManifoldSnapshot.ParamsDefinition;
    rid: 'ri.action.compute-spirit-manifold-snapshot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'compute-spirit-manifold-snapshot';

    signatures: computeSpiritManifoldSnapshot.Signatures;
  };
  apiName: 'computeSpiritManifoldSnapshot';
  type: 'action';
  unsanitizedApiName: 'compute-spirit-manifold-snapshot';
  osdkMetadata: typeof $osdkMetadata;
}

export const computeSpiritManifoldSnapshot: computeSpiritManifoldSnapshot = {
  apiName: 'computeSpiritManifoldSnapshot',
  type: 'action',
  unsanitizedApiName: 'compute-spirit-manifold-snapshot',
  osdkMetadata: $osdkMetadata,
};
