import request from '@/utils/request'

// 查询【请填写功能名称】列表
export function listInquiry(query) {
  return request({
    url: '/system/tool/api/packageMaterialInventoryInquiry',
    method: 'post',
    data: query
  })
}

// 查询【请填写功能名称】详细
export function getInquiry(id) {
  return request({
    url: '/ccgoy/tb/inquiry/' + id,
    method: 'get'
  })
}

// 新增【请填写功能名称】
export function addInquiry(data) {
  return request({
    url: '/ccgoy/tb/inquiry',
    method: 'post',
    data: data
  })
}

// 修改【请填写功能名称】
export function updateInquiry(data) {
  return request({
    url: '/ccgoy/tb/inquiry',
    method: 'put',
    data: data
  })
}

// 删除【请填写功能名称】
export function delInquiry(data) {
  return request({
    url: '/ccgoy/tb/inquiry/deleteByIds',
    method: 'delete',
    data: {ids: data}
  })
}
