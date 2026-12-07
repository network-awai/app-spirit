import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordPersonalObservation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    agencyPermille: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    arousalPermille: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    calmPermille: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    coherencePermille: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    connectednessPermille: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    dayIndex: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    deviceOnlyFlag: {
      displayName: 'DeviceOnlyFlag';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    dimensionId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    note: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    observationId: {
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
    sourceKind: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    valencePermille: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    valuePermille: {
      displayName: 'DayIndex';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
  };

  /**
   * Record a device-only permille observation (0..1000) across one well-becoming dimension.
   */
  export interface Params {
    readonly agencyPermille?: ActionParam.PrimitiveType<'integer'> | null;

    readonly arousalPermille?: ActionParam.PrimitiveType<'integer'> | null;

    readonly calmPermille?: ActionParam.PrimitiveType<'integer'> | null;

    readonly coherencePermille?: ActionParam.PrimitiveType<'integer'> | null;

    readonly connectednessPermille?: ActionParam.PrimitiveType<'integer'> | null;

    readonly dayIndex?: ActionParam.PrimitiveType<'integer'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly dimensionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly note?: ActionParam.PrimitiveType<'string'> | null;

    readonly observationId?: ActionParam.PrimitiveType<'string'> | null;

    readonly placeId?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly sourceKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly valencePermille?: ActionParam.PrimitiveType<'integer'> | null;

    readonly valuePermille?: ActionParam.PrimitiveType<'integer'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a device-only permille observation (0..1000) across one well-becoming dimension.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordPersonalObservation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordPersonalObservation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a device-only permille observation (0..1000) across one well-becoming dimension.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [agencyPermille]
 * @param {ActionParam.PrimitiveType<"integer">} [arousalPermille]
 * @param {ActionParam.PrimitiveType<"integer">} [calmPermille]
 * @param {ActionParam.PrimitiveType<"integer">} [coherencePermille]
 * @param {ActionParam.PrimitiveType<"integer">} [connectednessPermille]
 * @param {ActionParam.PrimitiveType<"integer">} [dayIndex]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.PrimitiveType<"string">} [dimensionId]
 * @param {ActionParam.PrimitiveType<"string">} [note]
 * @param {ActionParam.PrimitiveType<"string">} [observationId]
 * @param {ActionParam.PrimitiveType<"string">} [placeId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"string">} [sourceKind]
 * @param {ActionParam.PrimitiveType<"integer">} [valencePermille]
 * @param {ActionParam.PrimitiveType<"integer">} [valuePermille]
 */
export interface recordPersonalObservation extends ActionDefinition<recordPersonalObservation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordPersonalObservation';
    description: 'Record a device-only permille observation (0..1000) across one well-becoming dimension.';
    displayName: 'Record Personal Observation';
    modifiedEntities: {
      PersonalObservation: {
        created: true;
        modified: false;
      };
    };
    parameters: recordPersonalObservation.ParamsDefinition;
    rid: 'ri.action.record-personal-observation';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-personal-observation';

    signatures: recordPersonalObservation.Signatures;
  };
  apiName: 'recordPersonalObservation';
  type: 'action';
  unsanitizedApiName: 'record-personal-observation';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordPersonalObservation: recordPersonalObservation = {
  apiName: 'recordPersonalObservation',
  type: 'action',
  unsanitizedApiName: 'record-personal-observation',
  osdkMetadata: $osdkMetadata,
};
