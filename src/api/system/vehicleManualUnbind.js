import request from '@/utils/request'






/*
*  手动解绑托盘同步到SRM
*  SrmApiController
*/
export function manualUnbindPalletSyncToSrm(data) {
  return request({
    url: '/system/vehicleManualUnbind/receivedPalletSyncToSrm',
    method: 'post',
    data: data
  })
}
/*
*  添加到货托盘到tb_vehicle_manual_unbind,等待同步到SRM - add by wangC 2023-11-21
*
*/
export function addPalletToVehicleManualUnbind(data) {
  return request({
    url: '/system/vehicleManualUnbind/addReceivedPallet',
    method: 'post',
    data: data
  })
}

// 查询手动解绑的托盘历史列表
export function listVehicleManualUnbind(query) {
  return request({
    url: '/system/vehicleManualUnbind/selectTbVehicleManualUnbindList',
    method: 'get',
    params: query
  })
}
