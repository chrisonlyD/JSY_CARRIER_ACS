import request from '@/utils/request'

// 查询生成送货单列表
export function listDelivery(query) {
    return request({
        url: '/system/outbound/delivery/list',
        method: 'get',
        params: query
    })
}
// 查询生成送货单列表
export function listDelivery1(query) {
    return request({
        url: '/system/outbound/delivery/list1',
        method: 'get',
        params: query
    })
}

// 查询生成送货单详情
export function getDeliveryDetailPos(deliveryCode) {
    return request({
      url: '/system/outbound/delivery/s/' + deliveryCode,
      method: 'get'
    })
  }

// 查询生成送货单列表
export function getCarNumber(query) {
    return request({
        url: '/system/outbound/delivery/sizeQueryLicensePlateNumber/',
        method: 'get',
        params:  query
    })
}

//生成送货单No和车辆下拉框
export function getDeliveryCode() {
    return request({
        url: '/system/outbound/delivery/deliveryCode',
        method: 'get'
    })
}

//表格数据回显
export function getDeliveryTable(query) {
    return request({
        url: '/system/outbound/delivery/deliveryTable',
        method: 'get',
        params:  query
    })
}
// 新增送货单
export function addDelivery(data) {
    return request({
        url: '/system/outbound/delivery',
        method: 'post',
        data: data
    })
}
// 查询送货单详情
export function getDelivery(id) {
    return request({
        url: '/system/outbound/delivery/' + id,
        method: 'get'
    })
}

// 查询审核页面列表
export function listverify(query) {
    return request({
        url: '/system/outbound/delivery/listVerify',
        method: 'get',
        params: query
    })
}
// 批量审核列表
export function getVerify(query) {
    return request({
        url: '/system/outbound/delivery/getVerify',
        method: 'get',
        params: query
    })
}


// 审核确认发货
export function submitVenify(data) {
    return request({
        url: '/system/outbound/delivery',
        method: 'put',
        data: data
    })
}

// 审核确认收货
export function submitArrivalConfirmation(data) {
    return request({
        url: '/system/outbound/delivery/arrivalConfirmation',
        method: 'put',
        data: data
    })
}

//回显制单人
export function deliveryEchoCreator(query) {
    return request({
        url: '/system/outbound/delivery/deliveryEchoCreator',
        method: 'get',
        params: query
    })
  }
//回显下一个运输单
export function getYsdNo(query) {
    return request({
        url: '/system/outbound/delivery/getYsdNo',
        method: 'get',
        params: query
    })
  }
  //生成下一个运输单
export function getYsdNo1(query) {
    return request({
        url: '/system/outbound/delivery/getYsdNo1',
        method: 'get',
        params: query
    })
  }


  // 拆分拣货单
export function submitFormSplit(data) {
    return request({
        url: '/system/outbound/delivery/submitFormSplit',
        method: 'post',
        data: data
    })
}

// 查询生成送货单列表
export function deliveryReportDetail(query) {
    return request({
        url: '/system/outbound/delivery/deliveryReportDetail',
        method: 'get',
        params: query
    })
}

// 查询生成送货单列表
export function deliverySummaryReport(query) {
    return request({
        url: '/system/outbound/delivery/deliverySummaryReport',
        method: 'get',
        params: query
    })
}


// 用车申请接口 联众
export function useTruckApply(data) {
    return request({
        url: '/pda/useTruckApply',
        method: 'post',
        data: data
    })
}


// 修改车辆管理
export function updateTruck(data) {
    return request({
        url: '/system/outbound/deliveryTruck',
        method: 'put',
        data: data
    })
}