import request from '@/utils/request'

// 查询车辆管理列表
export function listDeliveryTruck(query) {
    return request({
        url: '/system/outbound/deliveryTruck/list',
        method: 'get',
        params: query
    })
}

// 查询车辆管理详细
export function getDeliveryTruck(id) {
    return request({
        url: '/system/outbound/deliveryTruck/' + id,
        method: 'get'
    })
}

// 新增车辆管理
export function addDeliveryTruck(data) {
    return request({
        url: '/system/outbound/deliveryTruck',
        method: 'post',
        data: data
    })
}

// 修改车辆管理
export function updateDeliveryTruck(data) {
    return request({
        url: '/system/outbound/deliveryTruck',
        method: 'put',
        data: data
    })
}

// 删除车辆管理
export function delDeliveryTruck(data) {
    return request({
        url: '/system/outbound/deliveryTruck/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
