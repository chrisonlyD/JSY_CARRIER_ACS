<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="客户类型" prop="customerType">
        <el-select v-model="queryParams.customerType" placeholder="请选择客户类型" clearable @keyup.enter.native="handleQuery">
          <el-option v-for="dict in dict.type.busi_customer_type" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="客户NO" prop="customerCode">
        <el-input v-model="queryParams.customerCode" placeholder="请输入客户NO" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="客户名称" prop="customerName">
        <el-input v-model="queryParams.customerName" placeholder="请输入所属客户名称" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>


      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['system:customerWarehouse:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" icon="el-icon-delete" plain size="mini" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['system:customerWarehouse:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" icon="el-icon-download" plain size="mini" @click="handleExport"
          v-hasPermi="['system:customerWarehouse:export']">导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="customerList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="50" align="center" :reserve-selection="true"/>
      <el-table-column type="index" width="50" label="序号" />
      <el-table-column label="客户类型" align="center" prop="tbCustomer.customerType">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.busi_customer_type" :value="scope.row.tbCustomer.customerType" />
        </template>
      </el-table-column>
      <el-table-column label="客户No" align="center" prop="tbCustomer.customerCode" />
      <el-table-column label="客户名称" align="center" prop="tbCustomer.customerName" />
      <el-table-column label="上级仓库名称" align="center" prop="tbWarehouse.topName" />
      <el-table-column label="库区名称" align="center" prop="tbWarehouse.parentName" />
      <el-table-column label="库位编号" align="center" prop="tbWarehouse.warehouseName" />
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
            <el-form-item label="仓库NO/仓库名称" prop="warehouseName">
              <el-input v-model="queryParamsMaterialCode.warehouseName" placeholder="上级仓库/库区名称/库位编号" clearable
                @keyup.enter.native="handleQueryMaterial" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
            </el-form-item>
          </el-form>
          <el-table :data="materialList" border v-loading="loadingTable" @selection-change="handMaterial" height="450" :row-key="getrowkeys1"  ref="table1">
            <el-table-column type="selection" width="50" align="center" @selection-change="handMaterial"  :reserve-selection="true"/>
            <el-table-column label="上级仓库" align="center" key="topName" prop="topName"
              :show-overflow-tooltip="true">
            </el-table-column>
            <el-table-column label="库区名称" align="center" key="parentName" prop="parentName"
              :show-overflow-tooltip="true" />
            <el-table-column label="库位编号" align="center" key="warehouseName" prop="warehouseName"
              :show-overflow-tooltip="true" />
          </el-table>
          <pagination v-show="totalCustomerMaterial > 0" :total="totalCustomerMaterial"
            :page.sync="queryParamsMaterialCode.pageNum" :limit.sync="queryParamsMaterialCode.pageSize"
            @pagination="handleSelectionChangeMaterial" />
        </el-col>
      </el-row>
      <!-- <div slot="footer" class="dialog-footer">
        <el-button type="primary" icon="el-icon-circle-check" @click="submitForm">确 定</el-button>
           <el-button icon="el-icon-close" @click="cancel">取 消</el-button>
      </div> -->
    </el-dialog>

  </div>
</template>

<script>
import { listCustomerWarehouse, delCustomerWarehouse, addCustomerWarehouse, SelectionChangeMaterial, getCustomerWarehouse } from "@/api/system/customerWarehouse";
import { getToken } from "@/utils/auth";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import index from "watch-size";
export default {
  name: "CustomerWarehouse",
  dicts: ['sys_normal_disable', 'sys_inspect', 'busi_customer_type', 'tb_warehouse_type'],
  components: { Treeselect },
  data() {
    return {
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
        warehouseCode: null,
        warehouseName: null,
      },
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        warehouseCode: null,
        warehouseName: null,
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
        url: process.env.VUE_APP_BASE_API + "/system/customerWarehouse/importData"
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
      listCustomerWarehouse(this.queryParams).then(response => {
        this.customerList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },

    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.customerCode = ''
      this.customerList2 = [];
      this.materialList = [];
      this.totalCustomerMaterial = 0;
      this.queryParamsMaterialCode.warehouseName = "";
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
        warehouseCode: null,
        warehouseName: null,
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
      this.queryParamsMaterialCode.warehouseName = "";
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
      this.title = "企业&仓库数据添加";
    },

    /** 验证表格数据完整性 */
    validateTableData() {
      if (this.form.multipleSelection.length == 0) {
        this.$modal.msgError("请选择仓库数据,操作失败");
        return false;
      } else if (this.form.multipleSelection.length > 1) {
        this.$modal.msgError("只能勾选一个仓库");
        return false;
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
          addCustomerWarehouse(this.form).then(response => {
            this.$modal.msgSuccess("新增成功");
            this.open = false;
            this.customerCode = '';
            this.materialList = [];
            this.totalCustomerMaterial = 0;
            this.queryParamsMaterialCode.warehouseName = "";
            this.getList();
            //
            this.reset();
          });
        }
      });
    },
    /** 查询企业No下拉拉列表*/
    getCustomerList() {
      this.form.customerId = null;
      this.form.customerCode = null;
      getCustomerWarehouse(this.form).then(response => {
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

      this.handleSelectionChangeMaterial();

    },

    // 查询新增表格中的数据
    handleSelectionChangeMaterial() {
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
        return delCustomerWarehouse(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/customerWarehouse/export', {
        ...this.queryParams
      }, `customerWarehouse${new Date().getTime()}.xlsx`)
    },

  }
};
</script>
