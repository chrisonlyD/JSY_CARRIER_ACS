import request from '@/utils/request'

// 查询【物料需求单对象】列表
export function listFinished(query) {
    return request({
        url: '/system/packing/finished/list',
        method: 'get',
        params: query
    })
}

// 新增包材成品基础数据
export function addFinished(data) {
  return request({
      url: '/system/packing/finished/',
      method: 'post',
      data: data
  })
}
 
// 查询包材成品基础数据详细
export function getFinished(id) {
  return request({
      url: '/system/packing/finished/' + id,
      method: 'get'
  })
}

// 修改包材成品基础数据
export function updateFinished(data) {
  return request({
      url: '/system/packing/finished/',
      method: 'put',
      data: data
  })
}
// 删除包材成品基础数据
export function delFinished(data) {
  return request({
      url: '/system/packing/finished/deleteByIds',
      method: 'delete',
      data: {ids: data}
  })
}