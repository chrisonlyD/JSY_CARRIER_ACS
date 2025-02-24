import request from '@/utils/request'

// 查询sys_unit列表
export function listSysunit(query) {
    return request({
        url: '/system/sys/sysunit/list',
        method: 'get',
        params: query
    })
}

// 查询sys_unit详细
export function getSysunit(id) {
    return request({
        url: '/system/sys/sysunit/' + id,
        method: 'get'
    })
}

// 新增sys_unit
export function addSysunit(data) {
    return request({
        url: '/system/sys/sysunit',
        method: 'post',
        data: data
    })
}

// 修改sys_unit
export function updateSysunit(data) {
    return request({
        url: '/system/sys/sysunit',
        method: 'put',
        data: data
    })
}

// 删除sys_unit
export function delSysunit(data) {
    return request({
        url: '/system/sys/sysunit/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
