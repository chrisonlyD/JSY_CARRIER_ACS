import request from '@/utils/request'

// 查询财务科目管理列表
export function listSubject(query) {
    return request({
        url: '/system//financial/subject/list',
        method: 'get',
        params: query
    })
}
// 查询财务科目管理列表
export function listSubject2(query) {
  return request({
    url: '/system//financial/subject/list2',
    method: 'get',
    params: query
  })
}
// 查询财务科目管理列表
export function listSubject3(query) {
  return request({
    url: '/system//financial/subject/list3',
    method: 'get',
    params: query
  })
}
// 查询财务科目管理详细
export function getSubject(id) {
    return request({
        url: '/system//financial/subject/' + id,
        method: 'get'
    })
}

// 新增财务科目管理
export function addSubject(data) {
    return request({
        url: '/system//financial/subject',
        method: 'post',
        data: data
    })
}

// 修改财务科目管理
export function updateSubject(data) {
    return request({
        url: '/system//financial/subject',
        method: 'put',
        data: data
    })
}

// 删除财务科目管理
export function delSubject(data) {
    return request({
        url: '/system//financial/subject/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}



// 查询树列表
export function handleTreeListFinancial(query) {
  return request({
    url: '/system/financial/subject/handleTreeListFinancial',
    method: 'get',
    params: query
  })
}
