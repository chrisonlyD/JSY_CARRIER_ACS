import request from '@/utils/request'

// 查询送货单签收接口列表
export function listStatus(query) {
    return request({
        url: '/system/srm/status/list',
        method: 'get',
        params: query
    })
}

// 查询送货单签收接口详细
export function getStatus(deliveryNo,sysSource) {
    return request({
        url: '/system/srm/status/'  + deliveryNo+ '/'+ sysSource,
        method: 'get'
    })
}



// 根据送货单签收数据生成载具数据
export function generateVehiclelist(data) {
  return request({
    url: '/system/deliveryStatusVehiclelist/generateVehiclelist',
    method: 'post',
    data: data
  })
}



// 载具装载方案列表-主表
export function getVehiclelistMaster(query) {
  return request({
    url: '/system/deliveryStatusVehiclelist/listMaster',
    method: 'get',
    params: query
  })
}

// 载具装载方案列表-明细
export function getVehiclelistDetail(query) {
  return request({
    url: '/system/deliveryStatusVehiclelist/listDetail',
    method: 'get',
    params: query
  })
}

// 载具装载方案列表-明细
export function surePostAccount(data) {
  return request({
    url: '/system/deliveryStatusVehiclelist/surePostAccount',
    method: 'post',
    data: data
  })
}


export function deleteByIdAndSystemSource(id) {
  return request({
    url: '/system/srm/status/deleteById/'+id,
    method: 'get'
  })
}