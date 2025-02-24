import request from '@/utils/request'

// 查询运营项目管理列表
export function listFinancialProject(query) {
    return request({
        url: '/system//financial/project/list2',
        method: 'get',
        params: query
    })
}

// 查询运营项目管理详细
export function getFinancialProject(id) {
    return request({
        url: '/system//financial/project/' + id,
        method: 'get'
    })
}

// 新增运营项目管理
export function addFinancialProject(data) {
    return request({
        url: '/system//financial/project',
        method: 'post',
        data: data
    })
}

// 修改运营项目管理
export function updateFinancialProject(data) {
    return request({
        url: '/system//financial/project',
        method: 'put',
        data: data
    })
}

// 删除运营项目管理
export function delFinancialProject(data) {
    return request({
        url: '/system//financial/project/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
