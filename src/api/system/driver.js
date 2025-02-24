import request from '@/utils/request'

// 查询月台司机列表
export function listDriver(query) {
    return request({
        url: '/system/otb/driver/list',
        method: 'get',
        params: query
    })
}

// 查询月台司机详细
export function getDriver(id) {
    return request({
        url: '/system/otb/driver/' + id,
        method: 'get'
    })
}

// 新增月台司机
export function addDriver(data) {
    return request({
        url: '/system/otb/driver',
        method: 'post',
        data: data
    })
}

// 修改月台司机
export function updateDriver(data) {
    return request({
        url: '/system/otb/driver',
        method: 'put',
        data: data
    })
}

// 删除月台司机
export function delDriver(data) {
    return request({
        url: '/system/otb/driver/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}

// 查询司机信息
export function getDriverMessage(str) {
    return request({
        url: '/system/otb/driver/getDriverMessage/'+str,
        method: 'get'
    })
}
