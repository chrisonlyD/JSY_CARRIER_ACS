import request from '@/utils/request'

// 查询子工厂公司信息详情列表
export function getsubfactorydetails(id) {
    return request({
        url: '/system/sys/subfactorydetails/'+id,
        method: 'get',
    })
}
// 查询子工厂部门详情列表
export function getsubfactoryDeptList(id) {
    return request({
        url: '/system/sys/subfactorydetails/dept/'+id,
        method: 'get',
    })
}
//查询子工厂岗位详情

export function getsubfactoryPostList(id,query) {
    return request({
        url: '/system/sys/subfactorydetails/post/'+id,
        method: 'get',
        params: query
    })
}

//查询子工厂角色详情

export function getsubfactoryRoleList(id,query) {
    return request({
        url: '/system/sys/subfactorydetails/role/'+id,
        method: 'get',
        params: query
    })
}




//查询子工厂用户详情

export function getsubfactoryUserList(id,query) {
    return request({
        url: '/system/sys/subfactorydetails/user/'+id,
        method: 'get',
        params: query
    })
}