import request from '@/utils/request'



// 查询到货单管理列表
export function listArrival(query) {
    return request({
        url: '/system/logistics/warehousing/arrival/list',
        method: 'get',
        params: query
    })
}

// 查询到货单管理列表2
export function listArrival2(query) {
  return request({
    url: '/system/logistics/warehousing/arrival/list2',
    method: 'get',
    params: query
  })
}
// 通过采购订单CODE查询采购订单详情物料
export function getOrderDetailList(ordercode) {
  return request({
    url: '/system/purchase/orderDetail/s/' + ordercode,
    method: 'get'
  })
}
// 通过采购订单CODE查询采购订单详情物料
export function getOrderDetailList4(ordercode) {
  return request({
    url: '/system/logistics/warehousing/arrivaldetail/s4/' + ordercode,
    method: 'get'
  })
}
// 通过预收货CODE查询采购订单详情物料
export function getOrderDetailList2(code) {
  return request({
    url: '/system/purchase/orderDetail/s2/' + code,
    method: 'get'
  })
}

// 通过预收货CODE查询采购订单详情物料
export function getArrivalDetails(code) {
  return request({
    url: '/system/logistics/warehousing/arrivaldetail/s/' + code,
    method: 'get'
  })
}




// 查询到货单管理详细
export function getArrival(id) {
    return request({
        url: '/system/logistics/warehousing/arrival/' + id,
        method: 'get'
    })
}

// 新增到货单管理
export function addArrival(data) {
    return request({
        url: '/system/logistics/warehousing/arrival',
        method: 'post',
        data: data
    })
}
// 新增到货单管理
export function addArrival2(data) {
  return request({
    url: '/system/logistics/warehousing/arrival/ss',
    method: 'post',
    data: data
  })
}

// 修改到货单管理
export function updateArrival(data) {
    return request({
        url: '/system/logistics/warehousing/arrival',
        method: 'put',
        data: data
    })
}

// 删除到货单管理
export function delArrival(data) {
    return request({
        url: '/system/logistics/warehousing/arrival/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
// 删除到货单管理
export function delArrival2(data) {
  return request({
    url: '/system/logistics/warehousing/arrival/ss/deleteByIds',
    method: 'delete',
    data: {ids: data}
  })
}

//新增页面预收货NO和制单人回显
export function getArrivalCodeAndCreate(query) {
  return request({
    url: '/system/logistics/warehousing/arrival/getArrivalCodeAndCreate',
    method: 'get',
    params: query
  })
}
// 查询到货托盘绑定模块列表
export function listVehicleArrival(query) {
  return request({
      url: '/system/logistics/warehousing/arrival/listVehicleArrival',
      method: 'get',
      params: query
  })
}


// 查询可绑定托盘数量
export function listVehicleArrivalMaterialCode(query) {
  return request({
      url: '/system/logistics/warehousing/arrival/listVehicleArrivalMaterialCode',
      method: 'get',
      params: query
  })
}

// 到货托盘的绑定
export function arrivalPalletBinding(data) {
  return request({
    url: '/system/logistics/warehousing/arrival/arrivalPalletBinding1',
      method: 'post',
      data: data
  })
}
// 查询标签托盘绑定
export function listHistoryVehicle(query) {
  return request({
      url: '/system/logistics/warehousing/arrival/listHistoryVehicle',
      method: 'get',
      params: query
  })
}

// 查询标签可绑定托盘数量
export function listHistoryVehicleMaterialCode(query) {
  return request({
      url: '/system/logistics/warehousing/arrival/listHistoryVehicleMaterialCode',
      method: 'get',
      params: query
  })
}

// 标签托盘托盘的绑定
export function historyPalletBinding(data) {
  return request({
    url: '/system/logistics/warehousing/arrival/historyPalletBinding',
      method: 'post',
      data: data
  })
}
// 查询已经绑定数量
export function getybNum(query) {
  return request({
      url: '/system/logistics/warehousing/arrival/arrivalPalletBindingBundledQuantity',
      method: 'get',
      params: query
  })
}
// 查询已经绑定数量
export function getybNumBiaoqian(query) {
  return request({
      url: '/system/logistics/warehousing/arrival/BiaoqianPalletBindQuantity',
      method: 'get',
      params: query
  })
}

// 到货明细报表
export function detailsOfTheReturnReport(query) {
  return request({
      url: '/system/logistics/warehousing/arrivaldetail/detailsOfTheReturnReport',
      method: 'get',
      params: query
  })
}

// 到货汇总报表
export function arrivalSummaryReport(query) {
  return request({
      url: '/system/logistics/warehousing/arrivaldetail/arrivalSummaryReport',
      method: 'get',
      params: query
  })
}



/*
 * 新增到货单  -  查询采购订单CODE列表NEW
 */
export function listPurchaseOrderDetailCode(data) {
  return request({
    url: '/system/logistics/warehousing/arrival/listPurchaseOrderDetailCode',
    method: 'post',
    data: data
  })
}


/*
 * 新增到货单  -  查询采购订单列表NEW
 */
export function listPurchaseOrderDetail(data) {
  return request({
    url: '/system/logistics/warehousing/arrival/listPurchaseOrderDetail',
    method: 'post',
    data: data
  })
}

/**
 * 关闭关联单据号
 */
export function closeRefTableCode(data) {
  return request({
    url: '/system/logistics/warehousing/arrival/closeRefTableCode',
    method: 'post',
    data: data
  })
}
