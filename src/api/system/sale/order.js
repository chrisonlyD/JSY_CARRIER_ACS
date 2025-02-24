import request from '@/utils/request'

// 查询【物料需求单对象】列表
export function listOrder(query) {
    return request({
        url: '/system/sale/order/list',
        method: 'get',
        params: query
    })
}

// 查询【物料需求单对象】详细
export function getOrder(id) {
    return request({
        url: '/system/sale/order/' + id,
        method: 'get'
    })
}

// 新增【物料需求单对象】
export function addOrder(data) {
    return request({
        url: '/system/sale/order',
        method: 'post',
        data: data
    })
}

// 修改【物料需求单对象】
export function updateOrder(data) {
    return request({
        url: '/system/sale/order',
        method: 'put',
        data: data
    })
}

// 删除【物料需求单对象】
export function delOrder(data) {
    return request({
        url: '/system/sale/order/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}

  // 查询新增页面添加物料弹出框表格的数据
export function SelectionChangeMaterial1(query) {
    return request({
      url: '/system/sale/order/materialList',
      method: 'get',
      params: query
    })
  }
     // 生成一个订单No以及回显制单人
  export function getOrderNo(query) {
    return request({
      url: '/system/sale/order/orderNo',
      method: 'get',
      params: query
    })
  }



  //查询订单新增表格信息
  export function getMaterialAndprices(query) {
    return request({
    url: '/system/sale/order/materialAndprices',
    method: 'get',
    params: query
})
}


  //修改的物料价格回显
  export function getMaterialPrice(query) {
    return request({
    url: '/system/sale/order/materialPrice',
    method: 'get',
    params: query
})
}


  //查询销售订单明细报表
  export function saleOrderReportForms(query) {
    return request({
    url: '/system/sale/order/saleOrderReportForms',
    method: 'get',
    params: query
})
}

  //查询销售汇总报表
  export function getSalesSummaryReport(query) {
    return request({
    url: '/system/sale/order/getSalesSummaryReport',
    method: 'get',
    params: query
})
}
