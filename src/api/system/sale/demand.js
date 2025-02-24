import request from '@/utils/request'

// 查询【物料需求单对象】列表
export function listDemand(query) {
    return request({
        url: '/system/sale/demand/list',
        method: 'get',
        params: query
    })
}

// 查询【物料需求单对象】详细
export function getDemand(id) {
    return request({
        url: '/system/sale/demand/' + id,
        method: 'get'
    })
}

// 新增【物料需求单对象】
export function addDemand(data) {
    return request({
        url: '/system/sale/demand',
        method: 'post',
        data: data
    })
}

// 修改【物料需求单对象】
export function updateDemand(data) {
    return request({
        url: '/system/sale/demand',
        method: 'put',
        data: data
    })
}

// 删除【物料需求单对象】
export function delDemand(data) {
    return request({
        url: '/system/sale/demand/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
//新增页面物料需求单NO和制单人回显
export function getDemandCodeAndName(query) {
    return request({
        url: '/system/sale/demand/CodeAndName',
        method: 'get',
        params: query
    })
}
//新增页面查询客户下拉框列表
export function getCustomerCodeSelect(query) {
    return request({
      url: '/system/sale/demand/customerCodeName',
      method: 'get',
      params: query
    })
  }
    
  // 查询新增页面添加物料弹出框表格的数据
export function SelectionChangeMaterial(query) {
    return request({
      url: '/system/sale/demand/materialList',
      method: 'get',
      params: query
    })
  }

    // 查询新增页面添加物料弹出框表格的数据
export function SelectionChangeMaterial2(query) {
  return request({
    url: '/system/sale/demand/materialList2',
    method: 'get',
    params: query
  })
}
  // 所有需求单单号
  export function getDemandNo(query) {
    return request({
      url: '/system/sale/demand/demandNo',
      method: 'get',
      params: query
    })
  }

    // 根据NO查需求详情
    export function getDemandDList(query) {
        return request({
          url: '/system/sale/demand/getDemandDList',
          method: 'get',
          params: query
        })
      }
