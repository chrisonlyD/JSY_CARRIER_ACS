import request from '@/utils/request'

// 查询载具主数据列表
export function listVehicle(query) {
    return request({
        url: '/system/vehicle/list',
        method: 'get',
        params: query
    })
}

// 查询载具主数据详细
export function getVehicle(id) {
    return request({
        url: '/system/vehicle/' + id,
        method: 'get'
    })
}

// 新增载具主数据
export function addVehicle(data) {
    return request({
        url: '/system/vehicle',
        method: 'post',
        data: data
    })
}

// 修改载具主数据
export function updateVehicle(data) {
    return request({
        url: '/system/vehicle',
        method: 'put',
        data: data
    })
}

// 载具上线
export function vehicleOnline(data) {
  return request({
    url: '/system/vehicle/vehicleOnline',
    method: 'put',
    data: {ids: data}
  })
}
// 载具下线
export function vehicleOffline(data) {
  return request({
    url: '/system/vehicle/vehicleOffline',
    method: 'put',
    data: {ids: data}
  })
}
// 删除载具主数据
export function delVehicle(data) {
    return request({
        url: '/system/vehicle/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}


// 同步载具主数据
export function syncTransactionVehicle(data) {
    return request({
        url: '/system/tool/api/synchronizationTrayInformation',
        method: 'post',
        data: data
    })
}


// 串码报警
export function stringCodeAlarm() {
    return request({
        url: '/system/vehicle/stringCodeAlarm',
        method: 'get'
    })
}

// 查询载具主数据列表
export function getListAll(query) {
    return request({
        url: '/system/bind/other/getList',
        method: 'get',
        params: query
    })
}
