import request from '@/utils/request'

// 查询出库功能列表
export function listOut(query) {
    return request({
        url: '/system/outbound/otherDelivery/list',
        method: 'get',
        params: query
    })
}

// 查询出库功能详细
export function getOut(id) {
    return request({
        url: '/system/outbound/otherDelivery/' + id,
        method: 'get'
    })
}

// 新增出库功能
export function addOut(data) {
    return request({
        url: '/system/outbound/otherDelivery',
        method: 'post',
        data: data
    })
}

// 修改出库功能
export function updateOut(data) {
    return request({
        url: '/system/outbound/otherDeliveryout',
        method: 'put',
        data: data
    })
}

// 删除出库功能
export function delOut(data) {
    return request({
        url: '/system/outbound/otherDelivery/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
    //回显下一个会生成的订单编号和制单人
    export function getOutNo(query) {
        return request({
          url: '/system/outbound/otherDelivery/outNo',
          method: 'get',
          params: query
        })
  }
      // 查询新增页面添加物料弹出框表格的数据
export function SelectionChangeMaterial(query) {
    return request({
      url: '/system/outbound/otherDelivery/materialList',
      method: 'get',
      params: query
    })
  }

        // 查询新增页面添加物料弹出框库存
export function getStockNum(query) {
    return request({
      url: '/system/outbound/otherDelivery/stockNum',
      method: 'get',
      params: query
    })
  }