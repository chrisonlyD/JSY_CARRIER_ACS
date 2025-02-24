import request from '@/utils/request'




/*
*  OTB获取预约时段
*  OtbApiController
*/
export function queryAppointAbsent(data) {
  return request({
    url: '/system/otb/appointApply/queryAppointAbsent',
    method: 'post',
    data: data
  })
}



// 查询otb预约申请列表
export function listAppointApply(query) {
  return request({
    url: '/system/otb/appointApply/list',
    method: 'get',
    params: query
  })
}

// 查询otb预约申请详细
export function getAppointApply(id) {
  return request({
    url: '/system/otb/appointApply/' + id,
    method: 'get'
  })
}

// 取消otb预约申请
export function cancelAppointApply(data) {
  return request({
    url: '/system/otb/appointApply/cancelAppointApply',
    method: 'post',
    data: data
  })
}

// 发送离开园区指令
export function sendExitDockCommand(data) {
  return request({
    url: '/system/otb/appointApply/sendExitCommand',
    method: 'post',
    data: data
  })
}


// 新增otb预约申请
export function addAppointApply(data) {
  return request({
    url: '/system/otb/appointApply',
    method: 'post',
    data: data
  })
}

// 修改otb预约申请
export function updateAppointApply(data) {
  return request({
    url: '/system/otb/appointApply',
    method: 'put',
    data: data
  })
}

// 删除otb预约申请
export function delAppointApply(data) {
  return request({
    url: '/system/otb/appointApply/deleteByIds',
    method: 'delete',
    data: {ids: data}
  })
}
