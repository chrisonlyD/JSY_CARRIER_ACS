<template> 
<div class="app-container">
   <el-tabs v-model="activeName" @tab-click="handleClick"  type="card">
    <el-tab-pane label="公司基本信息" name="first">
      <el-table v-loading="loading" :data="companyList" >
      <el-table-column type="index" width="60" label="序号" align="center"/> 
      <el-table-column label="公司名字" align="center" prop="name"/>
      <el-table-column label="电话" align="center" prop="phone"/>
      <el-table-column label="邮箱" align="center" prop="email"/>
      <el-table-column label="邮政编码" align="center" prop="postcode"/>
      <el-table-column label="管理账号" align="center" prop="username"/>
      <el-table-column label="管理密码" align="center"  prop="password">
        <template slot-scope="scope"> <span>*************</span> </template>
      </el-table-column>
      <el-table-column label="地址" align="center" prop="location"/>
      <el-table-column label="状态" align="center" prop="status">
      <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark"/>
    </el-table>
    </el-tab-pane>
      <el-tab-pane label="公司组织架构" name="second">
         <!-- 公司部门详情 -->
       <el-table  v-if="refreshTable" v-loading="loading" :data="deptList" row-key="id" :default-expand-all="isExpandAll">
       <el-table-column prop="deptName" label="部门名称" width="260" align="center"></el-table-column>
       <el-table-column prop="orderNum" label="排序" width="200"></el-table-column>
       <el-table-column label="邮箱" align="center" prop="email" width="200"/>
       <el-table-column label="手机号码" align="center" prop="phone"/>
       <el-table-column prop="status" label="状态" width="100">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="300">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改时间" align="center" prop="updateTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.updateTime) }}</span>
        </template>
      </el-table-column>
    </el-table>
    </el-tab-pane>
    <el-tab-pane label="公司基本岗位" name="third" >
           <!--  公司岗位详情-->
      <el-table v-loading="loading" :data="postList"  >
        
       <el-table-column label="岗位编号" align="center" prop="id" />
      <el-table-column label="岗位编码" align="center" prop="postCode" />
      <el-table-column label="岗位名称" align="center" prop="postName" />
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="400">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改时间" align="center" prop="updateTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.updateTime) }}</span>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getPostList"
           /> 
    </el-tab-pane>
    <el-tab-pane label="公司管理角色" name="fourth">
         <!--公司角色详情-->
    <el-table v-loading="loading" :data="roleList" >
      <el-table-column label="角色编号" prop="id" align="center" />
      <el-table-column label="角色名称" prop="roleName" :show-overflow-tooltip="true"  />
      <el-table-column label="权限字符" prop="roleKey" :show-overflow-tooltip="true"  />
      <el-table-column label="显示顺序" prop="roleSort" />
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="400">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改时间" align="center" prop="updateTime" width="200">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.updateTime) }}</span>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="totalRole>0"
      :total="totalRole"
      :page.sync="queryParamsRole.pageNum"
      :limit.sync="queryParamsRole.pageSize"
      @pagination="getRoleList"
    />

    </el-tab-pane>
    <el-tab-pane label="公司用户信息" name="user">
 <!--公司用户详情-->
     <el-table v-loading="loading" :data="userList">
          <el-table-column label="用户编号" align="center" key="id" prop="id" />
          <el-table-column label="用户名称" align="center" key="userName" prop="userName" :show-overflow-tooltip="true" />
          <el-table-column label="用户昵称" align="center" key="nickName" prop="nickName"  :show-overflow-tooltip="true" />
          <el-table-column label="部门" align="center" key="deptName" prop="dept.deptName"  :show-overflow-tooltip="true" />
          <el-table-column label="手机号码" align="center" key="phonenumber" prop="phonenumber" width="120" />
          <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
          <el-table-column label="创建时间" align="center" prop="createTime"  width="160">
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.createTime) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="修改时间" align="center" prop="updateTime"  width="160">
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.updateTime) }}</span>
            </template>
          </el-table-column>
     </el-table>
      <pagination
      v-show="totalUser>0"
      :total="totalUser"
      :page.sync="queryParamsUser.pageNum"
      :limit.sync="queryParamsUser.pageSize"
      @pagination="getUserList"

    />
    </el-tab-pane>
    </el-tabs> 
    </div>
</template>

<script>
import {getsubfactorydetails, getsubfactoryDeptList, getsubfactoryPostList, getsubfactoryRoleList, getsubfactoryUserList} from "@/api/system/subfactorydetails";

export default {
  
  name: "Company",
  dicts: ['sys_normal_disable'],
  data() {
    return {
      activeName: 'first',
      // 遮罩层
      loading: true,
      // 公司信息表格数据
      companyList: [],
      //公司部门表格数据
      deptList:[],
      //公司岗位数据
      postList:[],
      //公司角色数据
      roleList:[],
      //公司用户数据
      userList:[],
      //默认展开
      isExpandAll: true,
      // 总条数
      total: 0,
      totalUser: 0,
      totalRole:0,
      //重新渲染表格
      refreshTable: true,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        email: null,
        phone: null,
        contacts: null,
      },
      queryParamsRole: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        email: null,
        phone: null,
        contacts: null,
      },
      queryParamsUser: {
        pageNum: 1,
        pageSize: 10,
        name: null,
        email: null,
        phone: null,
        contacts: null,
      },
      // 表单参数
      form: {
      },
    };
  },
  created() {
    this.getList();
    this.getDeptList();
    this.getPostList();
    this.getRoleList();
    this.getUserList();
  },
  methods: {
    /** 查询公司信息 */
    getList() {
      let self_ = this;
      let id = this.$route.query.id;
      this.loading = true;
      getsubfactorydetails(id).then(response => {
        self_.companyList.push(response.data);
        self_.loading = false;
      });
    },
      /** 查询公司部门信息 */
    getDeptList(){
      let id = this.$route.query.id;
      this.loading = true;
      getsubfactoryDeptList(id).then(response => {
        this.deptList= this.handleTree(response.data);
        this.loading = false;
      });
     },
       /** 查询岗位信息 */
     getPostList(){
      let id = this.$route.query.id;
      this.loading = true;
      getsubfactoryPostList(id,this.queryParams).then(response => {
        this.postList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
     },
      /** 查询公司角色信息 */
    getRoleList(){
      let id = this.$route.query.id;
      this.loading = true;
      getsubfactoryRoleList(id,this.queryParamsRole).then(response => {
        this.roleList = response.rows;
       this.totalRole = response.total;
        this.loading = false;
      });
     },
       /** 查询公司用户信息 */
     getUserList(){
      let id = this.$route.query.id;
      this.loading = true;
      getsubfactoryUserList(id,this.queryParamsUser).then(response => {
        this.userList = response.rows;
        
        this.totalUser = response.total;
        this.loading = false;
      });
     },
      handleClick(tab, event) {
        console.log(tab, event);
      
      }
    }
  };
   
</script>
