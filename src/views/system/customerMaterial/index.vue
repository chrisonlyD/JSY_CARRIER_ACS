<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="客户类型" prop="customerType" >
        <el-select v-model="queryParams.customerType" placeholder="请选择客户类型" clearable @keyup.enter.native="handleQuery"  style="width: 100px;">
          <el-option v-for="dict in dict.type.busi_customer_type" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="客户NO" prop="customerCode">
        <el-input v-model="queryParams.customerCode" placeholder="请输入客户NO" clearable @keyup.enter.native="handleQuery" style="width: 100px;"/>
      </el-form-item>
      <el-form-item label="客户名称" prop="customerName">
        <el-input v-model="queryParams.customerName" placeholder="请输入客户名称" clearable style="width: 100px;"
          @keyup.enter.native="handleQuery" />
      </el-form-item>

      <el-form-item label="物料NO" prop="materialCode">
        <el-input v-model="queryParams.materialCode" placeholder="请输入物料NO" clearable @keyup.enter.native="handleQuery"  style="width: 150px;"/>
      </el-form-item>
      <el-form-item label="物料名称" prop="materialName">
        <el-input v-model="queryParams.materialName" placeholder="请输入物料名称" clearable style="width: 150px;"
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <!-- <el-form-item label="所属公司ID" prop="companyId">
        <el-input
          v-model="queryParams.companyId"
          placeholder="请输入所属公司ID"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['system:customerMaterial:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" icon="el-icon-delete" plain size="mini" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['system:customerMaterial:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport"
          v-hasPermi="['system:customerMaterial:import']">导入</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" icon="el-icon-download" plain size="mini" @click="handleExport"
          v-hasPermi="['system:customerMaterial:export']">导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="customerList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="50" align="center"  :reserve-selection="true"/>
      <el-table-column type="index" width="50" label="序号" />
      <el-table-column label="客户类型" align="center" prop="tbCustomer.customerType"  width="100">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.busi_customer_type" :value="scope.row.tbCustomer.customerType" />
        </template>
      </el-table-column>
      <el-table-column label="客户NO" align="center" prop="tbCustomer.customerCode"  width="100"/>
      <el-table-column label="客户名称" align="center" prop="tbCustomer.customerName"  width="150"/>
      <el-table-column label="物料NO" align="center" prop="tbMaterial.materialCode"  min-width="150px"/>
      <el-table-column label="物料名称" align="center" prop="tbMaterial.materialName" min-width="250px"/>
      <el-table-column label="供应量配额" align="center" prop="supplyQuota"  />
      <el-table-column label="描述" align="center" prop="tbCustomer.customerDesc" />
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status" />
        </template>
      </el-table-column>

    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或客户表对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="1000px" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24" align="left">
          <el-button type="primary" icon="el-icon-circle-check" @click="submitForm">确 定</el-button>
           <el-button icon="el-icon-close" @click="cancel">取 消</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="8">
          <el-form ref="form" :model="form" :rules="rules" label-width="80px">
            <el-form-item label="企业类型" prop="customerType">
              <el-select v-model="form.customerType" placeholder="请选择企业类型" @change="changeSelect">
                <el-option v-for="dict in dict.type.busi_customer_type" :key="dict.value" :label="dict.label"
                  :value="dict.value" @click.native="getCustomerList"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="企业名称" prop="customerCode">
              <el-select v-model="form.customerCode" clearable placeholder="请选择企业No" filterable @clear="clearCustomer">
                <el-option v-for="(item, index) in customerList2" :label="item" :key="item" :value="item"
                  @click.native="handleSelectionChangeMaterialCode(item)"></el-option>
              </el-select>

            </el-form-item>
            <el-form-item label="是否可用">
              <el-radio-group v-model="form.status">
                <el-radio v-for="dict in dict.type.sys_inspect" :key="dict.value"
                  :label="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :span="16">
          <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
            <el-form-item label="物料NO/物料名称" prop="materialName">
              <el-input v-model="queryParamsMaterialCode.materialName" placeholder="物料NO/物料名称" clearable
                @keyup.enter.native="handleQueryMaterial" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table :data="materialList" v-loading="loadingTable" @selection-change="handMaterial" height="580" :row-key="getrowkeys1"  ref="table1">
            <el-table-column type="selection" width="55" align="center" @selection-change="handMaterial" :reserve-selection="true"/>
            <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" width="150"
              :show-overflow-tooltip="true" />
            <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"
              :show-overflow-tooltip="true" />
            <el-table-column label="物料配额" align="center" key="supplyQuota" prop="supplyQuota" width="120px"
              :show-overflow-tooltip="true">
              <!-- <template scope="scope">
            <div class="input-box">
                <el-input size="small" v-model="form.supplyQuota" oninput="value=value.replace(/[^\d]/g,'')" placeholder="请输入整数"></el-input>
            </div>
          </template> -->
              <template slot-scope="scope">
                <el-input v-model="scope.row.supplyQuota" type="text" size="small" maxlength="10"
                  oninput="value=value.replace(/[^\d]/g,'')" placeholder="请输入整数" required />
              </template>
            </el-table-column>
          </el-table>
          <pagination v-show="totalCustomerMaterial > 0" :total="totalCustomerMaterial"
            :page.sync="queryParamsMaterialCode.pageNum" :limit.sync="queryParamsMaterialCode.pageSize"
            @pagination="getpage" />
        </el-col>
      </el-row>
      <!-- <div slot="footer" class="dialog-footer">
        <el-button type="primary" icon="el-icon-circle-check" @click="submitForm">确 定</el-button>
        <el-button icon="el-icon-close" @click="cancel">取 消</el-button>
      </div> -->
    </el-dialog>
    <!-- 用户导入对话框 -->
    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
        :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" /> 是否更新已经存在的企业物料数据
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
            @click="importTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" icon="el-icon-circle-check" @click="submitFileForm">确 定</el-button>
        <el-button icon="el-icon-close" @click="upload.open = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listCustomerMaterial, delCustomerMaterial, addCustomerMaterial, SelectionChangeMaterial, getCustomerCodeSelect } from "@/api/system/customerMaterial";
import { getToken } from "@/utils/auth";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import index from "watch-size";
export default {
  name: "customerMaterial",
  dicts: ['sys_normal_disable', 'sys_inspect', 'busi_customer_type', 'tb_material_type'],
  components: { Treeselect },
  data() {
    return {
      pagelist:[],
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
      totalCustomerMaterial: 0,
      // 客户表表格数据
      customerList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      loadingTable: false,
      // 查询参数
      customerList2: [],
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        customerType: null,
        customerCode: null,
        customerName: null,
        customerAddress: null,
        customerDesc: null,
        status: null,
        companyId: null,
        materialCode: null,
        materialName: null,
      },
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        materialCode: null,
        materialName: null,
        customerType: null,
      },
      //物料信息
      materialList: [],
      // 表单参数
      form: {
        customerType: null,
        customerCode: null,
        customerId: null,
        multipleSelection: [],
      },
      //     // 用户导入参数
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
        url: process.env.VUE_APP_BASE_API + "/system/customerMaterial/importData"
      },
      // 表单校验
      rules: {
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
        customerType: [
          { required: true, message: "企业类型不能为空", trigger: "blur" }
        ],
        customerCode: [
          { required: true, message: "企业No不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
    return row.id
},    getrowkeys1(row) {
    return row.id
},

    /** 查询客户表列表 */
    getList() {
      this.loading = true;
      listCustomerMaterial(this.queryParams).then(response => {
        this.customerList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },


    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.customerCode = '';
      this.customerList2 = [];
      this.materialList = [];
      this.totalCustomerMaterial = 0;
      this.queryParamsMaterialCode.materialName = "";
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        customerType: null,
        customerId: null,
        customerCode: null,
        customerName: null,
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
        companyId: null,
        materialCode: null,
        materialName: null,
        multipleSelection: [],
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
    /** 重置新增表格按钮操作 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialName = "";
      this.handleQueryMaterial();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    //多选框状态改变
    handMaterial(val) {
      this.form.multipleSelection = val;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "企业&物料数据添加";
    },

    /** 验证表格数据完整性 */
    validateTableData() {
      // if(this.form.customerType == null){
      //   this.$modal.msgError("需要选择企业类型");
      // }else if(this.form.customerCode ==null){
      //   this.$modal.msgError("需要选择企业NO");
      // }
      // else
      if (this.form.multipleSelection.length == 0) {
        this.$modal.msgError("请选择物料数据,操作失败");
        return false;
      } else {
        for (var i = 0; i < this.form.multipleSelection.length; i++) {
          if (this.form.multipleSelection[i].supplyQuota == '' || this.form.multipleSelection[i].supplyQuota == null) {
            this.$modal.msgError("有勾选的物料数据的物料配额为空");
            return false;
          }
        }
      }
      return true;
    },

    /** 提交按钮 */
    submitForm() {
      if (!this.validateTableData()) {
        return;
      }

      this.$refs["form"].validate(valid => {
        if (valid) {
          let index = null;
          for (var i = 0; i < this.form.customerCode.length; i++) {
            if (this.form.customerCode[i] == ')') {
              index = i;
            }
          }
          this.form.customerCode = this.form.customerCode.slice(1, index)
          addCustomerMaterial(this.form).then(response => {
            this.$modal.msgSuccess("新增成功");
            this.open = false;
            this.customerCode = '';
            this.materialList = [];
            this.totalCustomerMaterial = 0;
            this.queryParamsMaterialCode.materialName = "";
            this.getList();
            //
            this.reset();
              this.$nextTick(()=>{
                    this.$refs.table1.clearSelection(); //清除之前的选中状态
                  })
          });
        }
      });
    },
    /** 查询企业No下拉拉列表*/
    getCustomerList() {
      this.form.customerId = null;
      this.form.customerCode = null;
      getCustomerCodeSelect(this.form).then(response => {
        this.customerList2 = [];
        for (let i = 0; i < response.data.length; i++) {
          this.customerList2.push("(" + response.data[i].customerCode + ")" + response.data[i].customerName);
        }
      });
    },
    clearCustomer() {
      this.form.customerId = null;
      this.form.customerCode = null;
    },


    // 清空customerCode内容
    changeSelect() {
      this.form.customerCode = '';
      this.materialList = [];
      this.totalCustomerMaterial = 0;
    },
    //通过customerCode查询表格数据
    handleSelectionChangeMaterialCode(item) {
      this.form.customerId = item.id;
      this.handleSelectionChangeMaterial();
    },
    /** 记录分页之前的数据 */
    getpage(){
if(this.pagelist.length===0){
this.pagelist=this.materialList
}else {
this.materialList.forEach(item=>{
        let num = 0
          this.pagelist.some(val =>{
          num++
            if(val.id===item.id){
                val=item
            }else if(num===this.pagelist.length){
              this.pagelist.push(Object.assign({},item))
            }
          })
        })
}
 this.loadingTable = true;
       this.queryParamsMaterialCode.customerType = this.form.customerType;
       let index = null;
       for (var i = 0; i < this.form.customerCode.length; i++) {
         if (this.form.customerCode[i] == ')') {
           index = i;
         }
       }
       this.queryParamsMaterialCode.customerCode = this.form.customerCode.slice(1, index)
       SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
         this.materialList = response.rows;
         this.totalCustomerMaterial = response.total;
         this.loadingTable = false;
         for(let c =0 ;c<this.materialList.length;c++){
            for(let d =0 ;d<this.pagelist.length;d++){
                     if(this.materialList[c].id===this.pagelist[d].id){
                        this.materialList[c]=this.pagelist[d]
                     }
              }
         }
       });
},
    // 查询新增表格中的数据
    handleSelectionChangeMaterial() {
      this.pagelist=[];
      this.loadingTable = true;
      this.queryParamsMaterialCode.customerType = this.form.customerType;
      let index = null;
      for (var i = 0; i < this.form.customerCode.length; i++) {
        if (this.form.customerCode[i] == ')') {
          index = i;
        }
      }
      this.queryParamsMaterialCode.customerCode = this.form.customerCode.slice(1, index)
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalCustomerMaterial = response.total;
        this.loadingTable = false;
      });
    },

    //新增表格搜索
    handleQueryMaterial() {
      if (this.form.customerType != null & this.form.customerCode != null) {
        this.queryParamsMaterialCode.pageNum = 1;
        this.handleSelectionChangeMaterial();
      } else {
        this.$modal.msgError("企业类型或企业No不能为空");
      }

      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      if (row.id != null) {
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确认删除选中的记录').then(function () {
        return delCustomerMaterial(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.$nextTick(()=>{
                    this.$refs.table.clearSelection(); //清除之前的选中状态
                  })
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/customerMaterial/export', {
        ...this.queryParams
      }, `customerMaterial_${new Date().getTime()}.xlsx`)
    },
    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "企业物料关联导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download('system/customerMaterial/importTemplate', {
      }, `customerMaterial_template_${new Date().getTime()}.xlsx`)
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
    }
  }
};
</script>
