import request from '@/utils/request'

// 查询要货通知列表
export function listNeedInform(query) {
  return request({
    url: '/system/jsy/needInform/list',
    method: 'get',
    params: query
  })
}

// 获取要货通知详细信息
export function getNeedInform(id) {
  return request({
    url: '/system/jsy/needInform/' + id,
    method: 'get'
  })
}


// 新增要货通知
export function addNeedInform(data) {
  return request({
    url: '/api/need-inform',
    method: 'post',
    data: data
  })
}

// 修改要货通知
export function updateNeedInform(data) {
  return request({
    url: '/api/need-inform',
    method: 'put',
    data: data
  })
}

// 删除要货通知
export function delNeedInform(id) {
  return request({
    url: '/api/need-inform/' + id,
    method: 'delete'
  })
}
