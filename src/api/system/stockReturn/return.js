import request from '@/utils/request'

// 查询退货管理列表
export function listReturn(query) {
    return request({
        url: '/system/stockReturn/return/list',
        method: 'get',
        params: query
    })
}

// 查询退货管理详细
export function getReturn(query) {
    return request({
        url: '/system/stockReturn/return/id',
        method: 'get',
        params: query
    })
}

// 新增退货管理
export function addReturn(data) {
    return request({
        url: '/system/stockReturn/return',
        method: 'post',
        data: data
    })
}

// 修改退货管理
export function updateReturn(data) {
    return request({
        url: '/system/stockReturn/return',
        method: 'put',
        data: data
    })
}

// 删除退货管理
export function delReturn(data) {
    return request({
        url: '/system/stockReturn/return/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}

//回显采购退货单和制单人
export function getReturnNo(query) {
    return request({
      url: '/system/stockReturn/return/returnNo',
      method: 'get',
      params: query
    })
}

//回显销售退货单和制单人
export function getSaleNo(query) {
  return request({
    url: '/system/stockReturn/return/saleNo',
    method: 'get',
    params: query
  })
}

//回显租赁退货单和制单人
export function getRentNo(query) {
  return request({
    url: '/system/stockReturn/return/rentNo',
    method: 'get',
    params: query
  })
}

  // 查询销售退货添加物料列表
export function SelectionChangeMaterial(query) {
    return request({
      url: '/system/stockReturn/return/materialList',
      method: 'get',
      params: query
    })
  }

