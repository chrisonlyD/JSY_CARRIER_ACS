import request from '@/utils/request'
//
// // 查询包材组件基础数据列表
// export function listAssembly(query) {
//   return request({
//     url: '/system/tbGroupStowage/list',
//     method: 'get',
//     params: query
//   })
// }
// // 查询包材组件基础数据列表
// export function listAssembly1(query) {
//   return request({
//     url: '/system/packing/assembly/list1',
//     method: 'get',
//     params: query
//   })
// }
//
//
//
// //包材成品功能
// // 查询新增页面添加物料弹出框表格的数据
// export function SelectionChangeAssembly(query) {
//   return request({
//     url: '/system/tbGroupStowage/assemblyList',
//     method: 'get',
//     params: query
//   })
// }









export function listPageCalcRule(query) {
  return request({
    url: '/system/deliveryStatusVehiclelistCalcRule/listPage',
    method: 'get',
    params: query
  })
}
export function listTotalCalcRule(query) {
  return request({
    url: '/system/deliveryStatusVehiclelistCalcRule/listTotal',
    method: 'get',
    params: query
  })
}
export function getCalcRuleById(id) {
  return request({
    url: '/system/deliveryStatusVehiclelistCalcRule/id',
    method: 'get'
  })
}


export function listGroupStowage(query) {
  return request({
    url: '/system/tbGroupStowage/list',
    method: 'get',
    params: query
  })
}

// 查询包材组件基础数据详细
export function getGroupStowage(id) {
  return request({
    url: '/system/tbGroupStowage/' + id,
    method: 'get'
  })
}

// 新增包材组件基础数据
export function addGroupStowage(data) {
  return request({
    url: '/system/tbGroupStowage/',
    method: 'post',
    data: data
  })
}

// 修改包材组件基础数据
export function updateGroupStowage(data) {
  return request({
    url: '/system/tbGroupStowage/',
    method: 'put',
    data: data
  })
}

// 删除包材组件基础数据
export function delGroupStowage(data) {
  return request({
    url: '/system/tbGroupStowage/deleteByIds',
    method: 'delete',
    data: {ids: data}
  })
}
