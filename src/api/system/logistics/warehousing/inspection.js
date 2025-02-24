import request from '@/utils/request'

// 查询品质检验列表
export function listInspection(query) {
    return request({
        url: '/system/logistics/warehousing/inspection/list',
        method: 'get',
        params: query
    })
}

// 查询品质检验列表
export function listInspection1(query) {
    return request({
        url: '/system/logistics/warehousing/inspection/list11',
        method: 'get',
        params: query
    })
}
// 查询登记不良品模块列表
export function listInspection3(query) {
    return request({
        url: '/system/logistics/warehousing/inspection/list33',
        method: 'get',
        params: query
    })
}

// 查询品质检验列表2
export function listInspection2(query) {
    return request({
        url: '/system/logistics/warehousing/inspection/list2',
        method: 'get',
        params: query
    })
}

// 查询品质检验详细
export function getInspection(id) {
    return request({
        url: '/system/logistics/warehousing/inspection/' + id,
        method: 'get'
    })
}

// 新增品质检验
export function addInspection(data) {
    return request({
        url: '/system/logistics/warehousing/inspection',
        method: 'post',
        data: data
    })
}

// 修改品质检验
export function updateInspection(data) {
    return request({
        url: '/system/logistics/warehousing/inspection',
        method: 'put',
        data: data
    })
}

// 删除品质检验
export function delInspection(data) {
    return request({
        url: '/system/logistics/warehousing/inspection/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
//新增页面预收货NO和制单人回显
export function getTbInspectionCodeAndCreate(query) {
    return request({
      url: '/system/logistics/warehousing/inspection/getTbInspectionCodeAndCreate',
      method: 'get',
      params: query
    })
}
// 查询到货单列表
export function getArrivalList(query) {
  return request({
    url: '/system/logistics/warehousing/arrival/list1',
    method: 'get',
    params: query
  })
}


// 查询到货单列表2
export function getArrivalCodeList(query) {
    return request({
      url: '/system/logistics/warehousing/arrival/arrivalCodeListInsp',
      method: 'get',
      params: query
    })
  }


// 通过到货订单CODE查询采购订单详情物料
export function getInspectionDetailList(code) {
  return request({
    url: '/system/logistics/warehousing/inspectiondetail/s/' + code,
    method: 'get'
  })
}

// 品质质检报表
export function qualityInspectionReport(query) {
    return request({
        url: '/system/logistics/warehousing/inspectiondetail/qualityInspectionReport',
        method: 'get',
        params: query
    })
}

