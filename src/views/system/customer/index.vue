<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">

      <el-form-item label="客户类型" prop="customerType">
        <el-select
          v-model="queryParams.customerType"
          placeholder="客户类型"
          clearable

        >
          <el-option
            v-for="dict in dict.type.busi_customer_type1"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="客户NO" prop="customerCode" >
        <el-input
          v-model="queryParams.customerCode"
          placeholder="请输入客户NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
          <el-form-item label="客户名称" prop="customerName">
      <el-input
        v-model="queryParams.customerName"
        placeholder="请输入所属客户名称"
        clearable
        @keyup.enter.native="handleQuery"
      />
    </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['system:customer:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:customer:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:customer:export']"
        >导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport"
        >导入</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="customerList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="50px" align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" width="50px"/>
      <el-table-column label="客户类型" align="center" prop="customerType" width="80px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.busi_customer_type1" :value="scope.row.customerType"/>
        </template>
      </el-table-column>
      <el-table-column label="客户NO" align="center" prop="customerCode" width="200x">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.customerCode }}</a>
        </template>
        </el-table-column>
      <el-table-column label="客户简称" align="center" prop="customerName" width="150px" />
      <el-table-column label="客户全名" align="left" prop="customerFullName" min-width="200px" show-overflow-tooltip/>
      <el-table-column label="客户地址" align="left" prop="customerAddress" min-width="200px" show-overflow-tooltip/>
      <el-table-column label="联系人"  align="center" prop="contactName" width="100px"  show-overflow-tooltip/>
      <el-table-column label="联系电话"  align="center" prop="phoneNumber" width="100px" />
      <!-- <el-table-column label="客户描述" align="center" prop="customerDesc" /> -->
      <el-table-column label="状态" align="center" prop="status" width="80px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="150px">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改客户表对话框 -->
    <el-dialog center :title="title" :visible.sync="open" label-width="45%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" v-hasPermi="['system:customer:add']">确定新增</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm"  v-hasPermi="['system:customer:edit']">保存修改</el-button>
          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete1()"     v-hasPermi="['system:customer:remove']" >删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12" >
            <el-form-item label="客户类型" prop="customerType" label-width="120px">
              <el-select
                v-model="form.customerType"
                placeholder="客户类型"
                clearable
                style="width: 100%"
                @change="getAccountName()"
              >
                <el-option
                  v-for="dict in dict.type.busi_customer_type1"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="用户名称" prop="accountName" v-if="flag" label-width="120px">
              <el-select v-model="form.accountName" clearable placeholder="请选择关联用户" filterable style="width: 100%"  >
                    <el-option v-for="(item) in qualityList" :label="item.nickName" :key="item.userName" :value="item.userName" filterable></el-option>
                  </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12" >
        <el-form-item label="客户NO" prop="customerCode"  label-width="120px">
          <el-input v-model="form.customerCode" placeholder="请输入客户NO" style="width: 100%" :disabled="dis"/>
        </el-form-item>
        </el-col>
        <el-col :span="12" >
        <el-form-item label="客户地址" prop="customerAddress" label-width="120px">
          <el-input v-model="form.customerAddress"  placeholder="请输入内容" style="width: 100%"/>
        </el-form-item>
        </el-col>
        </el-row>

        <el-row :gutter="20">
        <el-col :span="12" >
        <el-form-item label="客户全称" prop="customerFullName" label-width="120px">
          <el-input v-model="form.customerFullName"  placeholder="请输入内容" style="width: 100%"/>
        </el-form-item>
         </el-col>
        <el-col :span="12" >
        <el-form-item label="客户简称" prop="customerName" label-width="120px">
          <el-input v-model="form.customerName"  placeholder="请输入内容"  style="width: 100%" />
        </el-form-item>
        </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12" >
        <el-form-item label="联系人" prop="contactName" label-width="120px">
          <el-input v-model="form.contactName"  placeholder="请输入联系人姓名" style="width: 100%"/>
        </el-form-item>
        </el-col>
        <el-col :span="12" >
        <el-form-item label="联系人电话" prop="phoneNumber"  label-width="120px">
          <el-input v-model="form.phoneNumber" placeholder="请输入联系人电话"  oninput="if(value.length>11){value=value.slice(0,11)}" style="width: 100%"/>
        </el-form-item>
        </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12" >
        <el-form-item label="供应商评级" prop="supplierRate" label-width="120px">
          <el-input v-model="form.supplierRate"  placeholder="请输入供应商评级" style="width: 100%"/>
        </el-form-item>
         </el-col>
        <el-col :span="12" >
        <el-form-item label="客户描述" prop="customerDesc"  label-width="120px">
          <el-input v-model="form.customerDesc" placeholder="请输入内容" style="width: 100%"/>
        </el-form-item>
        </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12" >
        <el-form-item label="状态" label-width="120px" >
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="dict in dict.type.sys_normal_disable"
              :key="dict.value"
              :label="dict.value"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-col>
      </el-row>
      </el-form>
    </el-dialog>
         <!-- 客户导入框 -->
         <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
        :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" /> 是否更新已经存在的客户数据
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
            @click="importTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="uploadOpen">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listCustomer1, getCustomer, delCustomer, addCustomer, updateCustomer} from "@/api/system/customer";
import { listUserNopage } from "@/api/system/vehicleCommonTube/history";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { getToken } from "@/utils/auth";
export default {
  name: "Customer",
  dicts: ['sys_normal_disable','busi_customer_type1'],
  data() {
    return {
      dis:false,
      currentDataId:null,
      deleteFlag:false,
      addFlag:false,
      showFlag: false,
      flag:false,
      qualityList:[],
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 客户表表格数据
      customerList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        customerType: null,
        customerCode: null,
        customerName: null,
        phoneNumber: null,
        contactName: null,
        customerAddress: null,
        customerDesc: null,
        status: null,
        companyId: null
      },
      // 表单参数
      form: {},
      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        // 是否禁用上传
        isUploading: false,
        // 是否更新已经存在的用户数据
        updateSupport: 0,
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken() },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/system/sys/customer/importData"
      },
      // 表单校验
      rules: {
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
        customerCode: [
          { required: true, message: "请输入客户编号", trigger: "blur" }
        ],
        customerName: [
          { required: true, message: "请输入客户名称", trigger: "blur" }
        ],
        customerType: [
          { required: true, message: "请输入客户类型", trigger: "blur" }
        ],
        customerFullName: [
          { required: true, message: "请输入客户全称", trigger: "blur" }
        ],
        // phoneNumber: [
        //   { required: true,message: "请输出联系人电话", trigger: "blur"}
        // ],
      }
    };
  },
  created() {
    this.getList();
    this.getUserList();
  },
  methods: {

    /** 查询客户表列表 */
    getList() {
      this.loading = true;
      listCustomer1(this.queryParams).then(response => {
        this.customerList = response.rows;
        this.total = response.total;
        this.loading = false;

      });
    },
    getrowkeys(row) {
      return row.id
    },

    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.flag=false;
      this.getUserList();
    },
    // 表单重置
    reset() {
      this.form = {
        accountName:null,
        customerFullName: null,
        supplierRate: null,
        id: null,
        customerType: null,
        customerCode: null,
        customerName: null,
        contactName: null,
        phoneNumber: null,
        customerAddress: null,
        customerDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.deleteFlag = false;
      this.addFlag = true;
      this.dis = false;
      this.showFlag = false;
      this.reset();
      this.open = true;
      this.title = "添加客户记录";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {

      if(row.customerType=="bcs"){
        this.flag=true;
      }

      this.deleteFlag=true;
      this.addFlag = false;
      this.showFlag = true;
      this.dis = true;
      this.reset();
      this.currentDataId = row.id;
      const id = row.id || this.ids
      getCustomer(id).then(response => {
        this.form = response.data;
        if(response.data.sysUser!=null){
          this.qualityList.push(response.data.sysUser);
        }
        this.open = true;
        this.title = "修改客户记录";
      });
    },
    /** 提交按钮 */
    submitForm() {
      if(this.form.customerName.indexOf('(') !== -1 || this.form.customerName.indexOf(')') !== -1  || this.form.customerName.indexOf('（') !== -1  || this.form.customerName.indexOf('）') !== -1){
        this.$modal.msgWarning("客户名称中不能包含（）");
        return;
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateCustomer(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addCustomer(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delCustomer(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
        /** 删除按钮操作 */
    handleDelete1(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认').then(function() {
        return delCustomer(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/sys/customer/export', {
        ...this.queryParams
      }, `customer_${new Date().getTime()}.xlsx`)
    },
    getUserList() {
       //获取用户表
       listUserNopage().then(response => {
        this.qualityList = response.data;
      });
    },
    getAccountName(){
      if(this.form.customerType=="bcs"){
        this.flag=true;
      }else{
        this.flag=false;
      }
    },
     /** 导入按钮操作 */
     handleImport() {
      this.upload.title = "客户数据导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download("/system/sys/customer/importTemplate", {
      }, `Customer_${new Date().getTime()}.xlsx`)
    },
    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },
    // 文件上传成功处理
    handleFileSuccess(response, file, fileList) {
      this.upload.open = false;
      this.upload.isUploading = false;
      this.$refs.upload.clearFiles();
      this.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true });
      this.getList();
    },
    // 提交上传文件
    submitFileForm() {
      this.$refs.upload.submit();
    },
    //取消清除文件
    uploadOpen(){
      this.upload.open = false;
      this.$refs.upload.clearFiles();
    }

  }
};
</script>
