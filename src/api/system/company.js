import request from '@/utils/request'

// 查询公司信息列表
export function listCompany(query) {
    return request({
        url: '/system/sys/company/list',
        method: 'get',
        params: query
    })
}

// 查询公司信息详细
export function getCompany(id) {
    return request({
        url: '/system/sys/company/' + id,
        method: 'get'
    })
}
// 查询公司m名称列表
export function getCompanyNameList(id) {
    return request({
        url: '/system/sys/company/selectAllName',
        method: 'get'
    })
}

// 新增公司信息
export function addCompany(data) {
    return request({
        url: '/system/sys/company',
        method: 'post',
        data: data
    })
}

// 修改公司信息
export function updateCompany(data) {
    return request({
        url: '/system/sys/company',
        method: 'put',
        data: data
    })
}

// 删除公司信息
export function delCompany(data) {
    return request({
        url: '/system/sys/company/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
