import request from '@/utils/request'

// 查询到货绑定托盘列表
export function listArrival(query) {
    return request({
        url: '/system/tb/arrival/selectTbVehicleArrivalList',
        method: 'get',
        params: query
    })
}

// 查询到货绑定托盘详细
export function getArrival(id) {
    return request({
        url: '/system/tb/arrival/' + id,
        method: 'get'
    })
}

// 新增到货绑定托盘
export function addArrival(data) {
    return request({
        url: '/system/tb/arrival',
        method: 'post',
        data: data
    })
}

// 修改到货绑定托盘
export function updateArrival(data) {
    return request({
        url: '/system/tb/arrival',
        method: 'put',
        data: data
    })
}

// 删除到货绑定托盘
export function delArrival(data) {
    return request({
        url: '/system/tb/arrival/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}

export function receivingPalletStatus(data) {
  return request({
    url: '/system/tb/arrival/receivedPalletSyncToSrm',
    method: 'post',
    data: data
  })
}








/*
*  到货托盘同步到SRM - add by wangC 2023-11-20
*  SrmApiController
*/
export function receivedPalletSyncToSrm(data) {
  return request({
    url: '/system/tool/api/receivedPalletSyncToSrm',
    method: 'post',
    data: data
  })
}

/*
*  添加到货托盘到tb_vehicle_arrival,等待同步到SRM - add by wangC 2023-11-21
*
*/
export function addReceivedPallet(data) {
  return request({
    url: '/system/tb/arrival/addReceivedPallet',
    method: 'post',
    data: data
  })
}
