import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { SpiritAuditRecord } from '../objects/SpiritAuditRecord.js';

export namespace clearDeviceOnlyPersonalData {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actionApiName: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    actorId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    actorKind: {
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
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<SpiritAuditRecord>;
    };
    operationId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    receiptDigestSha256: {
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
    route: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    summary: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    targetObjectId: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    verdict: {
      displayName: 'StageId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Immediately wipe all deviceOnlyFlag=true personal observations, Spirit nodes, places, imprints, and contexts.
   */
  export interface Params {
    readonly actionApiName?: ActionParam.PrimitiveType<'string'> | null;

    readonly actorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly actorKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly deviceOnlyFlag?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<SpiritAuditRecord>;

    readonly operationId?: ActionParam.PrimitiveType<'string'> | null;

    readonly receiptDigestSha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly route?: ActionParam.PrimitiveType<'string'> | null;

    readonly summary?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetObjectId?: ActionParam.PrimitiveType<'string'> | null;

    readonly verdict?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Immediately wipe all deviceOnlyFlag=true personal observations, Spirit nodes, places, imprints, and contexts.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: clearDeviceOnlyPersonalData.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<clearDeviceOnlyPersonalData.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Immediately wipe all deviceOnlyFlag=true personal observations, Spirit nodes, places, imprints, and contexts.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [actionApiName]
 * @param {ActionParam.PrimitiveType<"string">} [actorId]
 * @param {ActionParam.PrimitiveType<"string">} [actorKind]
 * @param {ActionParam.PrimitiveType<"boolean">} [deviceOnlyFlag]
 * @param {ActionParam.ObjectType<SpiritAuditRecord>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [operationId]
 * @param {ActionParam.PrimitiveType<"string">} [receiptDigestSha256]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"string">} [route]
 * @param {ActionParam.PrimitiveType<"string">} [summary]
 * @param {ActionParam.PrimitiveType<"string">} [targetObjectId]
 * @param {ActionParam.PrimitiveType<"string">} [verdict]
 */
export interface clearDeviceOnlyPersonalData extends ActionDefinition<clearDeviceOnlyPersonalData.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'clearDeviceOnlyPersonalData';
    description: 'Immediately wipe all deviceOnlyFlag=true personal observations, Spirit nodes, places, imprints, and contexts.';
    displayName: 'Clear Device-Only Personal Data';
    modifiedEntities: {
      SpiritAuditRecord: {
        created: false;
        modified: true;
      };
    };
    parameters: clearDeviceOnlyPersonalData.ParamsDefinition;
    rid: 'ri.action.clear-device-only-personal-data';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'clear-device-only-personal-data';

    signatures: clearDeviceOnlyPersonalData.Signatures;
  };
  apiName: 'clearDeviceOnlyPersonalData';
  type: 'action';
  unsanitizedApiName: 'clear-device-only-personal-data';
  osdkMetadata: typeof $osdkMetadata;
}

export const clearDeviceOnlyPersonalData: clearDeviceOnlyPersonalData = {
  apiName: 'clearDeviceOnlyPersonalData',
  type: 'action',
  unsanitizedApiName: 'clear-device-only-personal-data',
  osdkMetadata: $osdkMetadata,
};
