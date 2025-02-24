import request from '@/utils/request'

// 查询【物料需求单对象】列表
export function listpickup(query) {
  return request({
    url: '/system/sale/pickup/list',
    method: 'get',
    params: query
  })
}

//回显制单人
export function getpickupName(query) {
  return request({
    url: '/system/sale/pickup/pickupName',
    method: 'get',
    params: query
  })
}


// 回显订单详情
export function getOrder(saleOrderCode) {
  return request({
    url: '/system/sale/pickup/s/' + saleOrderCode,
    method: 'get'
  })
}

// 回显订单详情已拣数量
export function getpickNum1(saleOrderCode) {
  return request({
    url: '/system/sale/pickupDetail/s/' + saleOrderCode,
    method: 'get',
  })
}
// 新增拣货单
export function addpickup(data) {
  return request({
    url: '/system/sale/pickup',
    method: 'post',
    data: data
  })
}


// 查询拣货单详细
export function getpickup(id) {
  return request({
    url: '/system/sale/pickup/' + id,
    method: 'get'
  })
}


// 删除拣货单
export function delPickup(data) {
  return request({
    url: '/system/sale/pickup/deleteByIds',
    method: 'delete',
    data: { ids: data }
  })
}
// 查询库存表
export function liststock(query) {
  return request({
    url: '/system/warehouse/listStock',
    method: 'get',
    params: query
  })
}

//查询共丰内部拣货库位信息
export function selectListGFStock(query) {
  return request({
    url: '/system/warehouse/selectListGFStock',
    method: 'get',
    params: query
  })
}


// 修改车辆管理
export function pickupStatus(data) {
  return request({
    url: '/system/sale/pickup',
    method: 'put',
    data: data
  })
}

// 查询拣货托盘绑定列表
export function listPickupVehicle(query) {
  return request({
    url: '/system/sale/pickup/listPickupVehicle',
    method: 'get',
    params: query
  })
}
// 查询拣货单可绑定托盘数量
export function listPickupVehicleMaterialCode(query) {
  return request({
    url: '/system/sale/pickup/listPickupVehicleMaterialCode',
    method: 'get',
    params: query
  })
}

// 拣货单托盘的绑定
export function pickupPalletBinding(data) {
  return request({
    url: '/system/sale/pickup/pickupPalletBinding',
    method: 'post',
    data: data
  })
}

//回显制单人
export function EchoCreator(query) {
  return request({
    url: '/system/sale/pickup/EchoCreator',
    method: 'get',
    params: query
  })
}

// 通过code查看拣货单详情
export function getpickupCode(pickupCode) {
  return request({
    url: '/system/sale/pickup/a/' + pickupCode,
    method: 'get'
  })
}
