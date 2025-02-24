import request from '@/utils/request'



// 查询采购申请列表
export function listOrder(query) {
    return request({
        url: '/system/purchase/order/list2',
        method: 'get',
        params: query
    })
}
// 查询采购申请列表
export function listOrder22(query) {
  return request({
      url: '/system/purchase/order/list22',
      method: 'get',
      params: query
  })
}
// 查询采购申请列表
export function listOrder3(query) {
  return request({
    url: '/system/purchase/order/list',
    method: 'get',
    params: query
  })
}
// 查询采购申请列表
export function listOrder4(query) {
  return request({
    url: '/system/purchase/order/list4',
    method: 'get',
    params: query
  })
}


// 查询采购申请详细
export function getOrder(id) {
    return request({
        url: '/system/purchase/order/' + id,
        method: 'get'
    })
}
//查询订单详情
export function getOrderDetail(ordercode) {
  return request({
    url: '/system/purchase/orderDetail/s/' + ordercode,
    method: 'get'
  })
}
// 新增采购申请
export function addOrder(data) {
    return request({
        url: '/system/purchase/order',
        method: 'post',
        data: data
    })
}

// 修改采购申请
export function updateOrder(data) {
    return request({
        url: '/system/purchase/order',
        method: 'put',
        data: data
    })
}

// 删除采购申请
export function delOrder(data) {
    return request({
        url: '/system/purchase/order/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
//查询物料列表
export function SelectionChangeMaterial(query) {
  return request({
    url: '/system/sys/material/materialList',
    method: 'get',
    params: query
  })
}

//新增页面物料需求单NO和制单人回显
export function getPurchaseOrderCode(query) {
  return request({
    url: '/system/purchase/order/getPurchaseOrderCode',
    method: 'get',
    params: query
  })
}

// 查询客户下拉框列表
export function getPurchaseOrderCodeSelect(query) {
  return request({
    url: '/system/customerMaterial/customerCodeName',
    method: 'get',
    params: query
  })
}
//批量通过
export function updateOrderStatus(data) {
  return request({
    url: '/system/purchase/order/updateOrderStatus',
    method: 'put',
    data: {ids: data}
  })
}
//批量驳回
export function updateOrderStatusReject(data) {
  return request({
    url: '/system/purchase/order/updateOrderStatusReject',
    method: 'put',
    data: {ids: data}
  })
}

//批量完成
export function updateOrderStatusComplete(data) {
  return request({
    url: '/system/purchase/order/updateOrderStatusComplete',
    method: 'put',
    data: {ids: data}
  })
}

//到货管理申请数量等于到货数量总和后 修改状态为 完成采购
export function upPurchaseOrderStatus(paramsData) {
  return request({
    url: '/system/purchase/order/upPurchaseOrderStatus',
    method: 'post',
    data: paramsData
  })
}

// 采购订单报表查询
export function purchaseOrderReport(query) {
  return request({
      url: '/system/purchase/order/purchaseOrderReport',
      method: 'get',
      params: query
  })
}

// 采购订单报表汇总查询
export function purchaseSummaryReport(query) {
  return request({
      url: '/system/purchase/order/purchaseSummaryReport',
      method: 'get',
      params: query
  })
}


// 查询采购申请列表
export function listNotVehicleOrderList(paramsData) {
  return request({
    url: '/system/purchase/order/listNotVehicleOrderList',
    method: 'post',
    data: paramsData
  })
}



  // 修改采购订单
  export function updateOrderDetail(paramsData) {
    return request({
      url: '/system/purchase/order/updateOrderDetail',
      method: 'post',
      data: paramsData
    })
}
