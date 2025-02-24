<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="仓库类型" prop="materialType">
        <el-select
          v-model="queryParams.warehouseType"
          placeholder="请选择仓库类型"
          clearable
          style="width: 240px">
          <el-option
            v-for="dict in dict.type.tb_warehouse_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"/>
        </el-select>
      </el-form-item>

      <!-- <el-form-item label="仓库NO" prop="warehouseCode" label-width="100px">
        <el-input
          v-model="queryParams.warehouseCode"
          placeholder="请输入仓库NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->

      <el-form-item label="仓库名称" prop="warehouseName">
        <el-input
          v-model="queryParams.warehouseName"
          placeholder="请输入仓库名称"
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
          v-hasPermi="['system:warehouse:add']"
        >新增</el-button>
      </el-col>

      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:warehouse:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table
      v-if="refreshTable"
      v-loading="loading"
      :data="warehouseList"
      row-key="id"
      :default-expand-all="isExpandAll"
      :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
      @selection-change="handleSelectionChange"

    >
      <el-table-column label="序号" align="center" type="index"/>
      <!-- <el-table-column label="上级仓库NO" align="center" prop="parentWarehouseCode" /> -->
      <el-table-column label="上级仓库名称" align="center" prop="parentName" />
      <!-- <el-table-column label="仓库NO" align="center" prop="warehouseCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.warehouseCode }}</a>
        </template>
      </el-table-column> -->
      <el-table-column label="仓库名称" align="center" prop="warehouseName" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.warehouseName }}</a>
        </template>
        </el-table-column>
        <el-table-column label="仓库类型" align="center" prop="warehouseType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_warehouse_type" :value="scope.row.warehouseType"/>
        </template>
      </el-table-column>
      <el-table-column label="仓库用途" align="center" prop="warehouseAddress" />
      <el-table-column label="仓库描述" align="center" prop="warehouseDesc" />
        <el-table-column label="是否可用" align="center" prop="status">
          <template slot-scope="scope">
            <dict-tag :options="dict.type.sys_inspect" :value="scope.row.status"/>
          </template>
        </el-table-column>
        <el-table-column label="生成时间" align="center" prop="createTime" width="180">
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

    <!-- 添加或修改仓库对话框 -->
    <el-dialog center :title="title" :visible.sync="open" label-width="45%" append-to-body @close="cancel">
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm">生成库存地点</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12" >
            <el-form-item label="上级仓库" prop="parentId">
              <treeselect v-model="form.parentId" :options="warehouseOptions" :normalizer="normalizer" placeholder="选择上级仓库"  />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="仓库名称" prop="warehouseName">
                <el-input v-model="form.warehouseName" placeholder="请输入仓库名称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
            <el-form-item label="是否可用">
              <el-radio-group v-model="form.status">
                <el-radio
                  v-for="dict in dict.type.sys_inspect"
                  :key="dict.value"
                  :label="dict.value"
                >{{dict.label}}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库用途" prop="warehouseAddress">
              <el-input v-model="form.warehouseAddress" placeholder="请填写仓库用途" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仓库描述" prop="warehouseDesc" >
              <el-input v-model="form.warehouseDesc" placeholder="请输入内容" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listWarehouse, getWarehouse, delWarehouse, addWarehouse, updateWarehouse ,handleTreeListWarehouse} from "@/api/system/warehouse";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  name: "Warehouse",
  dicts: ['sys_normal_disable','tb_warehouse_type','sys_inspect'],
  components: { Treeselect },
  data() {
    return {
      currentDataId:null,
      deleteFlag:false,
      addFlag:false,
      showFlag: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
       // 部门树选项
       warehouseOptions: [],
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 仓库表格数据
      warehouseList: [],
      // 是否展开，默认全部展开
      isExpandAll: false,
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 重新渲染表格状态
      refreshTable: true,
      // 查询参数
      queryParams: {
        warehouseType: undefined,
        warehouseCode: undefined,
        warehouseName: undefined,
        status: undefined,
        pageNum: 1,
        pageSize: 10
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
        parentId: [
          { required: true, message: "上级仓库不能为空", trigger: "blur" }
        ],
        warehouseName: [
          { required: true, message: "仓库名称不能为空", trigger: "blur" }
        ],
        // warehouseCode: [
        //   { required: true, message: "仓库NO不能为空", trigger: "blur" }
        // ],

        warehouseType: [
          { required: true, message: "仓库类型必须选择", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();

  },

  methods: {

    /** 查询仓库列表 */
    getList() {
      this.loading = true;
      listWarehouse(this.queryParams).then(response => {
        this.warehouseList =response.rows;
         this.total = response.total;
        this.loading = false;
      });
    },
         /** 查询菜单下拉树结构 */
    getTreeselect() {
      handleTreeListWarehouse().then(response => {
        this.warehouseOptions = [];
        let arr=[];
        let warehouse = { id: 0, parentId: null, warehouseName: 'ROOT', children: [] };
        for(let i=0; i<response.data.length;i++){
            if(response.data[i].parentId==0){
                arr.push(response.data[i])
            }
        }
        let whTree = this.handleTree(arr, "id");
        warehouse.children = whTree;
        this.warehouseOptions.push(warehouse);
      });
    },
     /** 转换仓库数据结构 */
     normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.warehouseName,
        children: node.children
      };
    },
    /** 展开/折叠操作 */
    toggleExpandAll() {
      this.refreshTable = false;
      this.isExpandAll = !this.isExpandAll;
      this.$nextTick(() => {
        this.refreshTable = true;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.warehouseOptions=[];
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        warehouseType: null,
        parentId: null,
        parentWarehouseCode: null,
        idPath: null,
        warehouseCode: null,
        warehouseName: null,
        safetyLower: null,
        safetyUpper: null,
        warehouseAddress: null,
        warehouseDesc: null,
        supplyQuota: null,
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
    //新增
    handleAdd(row) {
      this.deleteFlag = false;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.getTreeselect();
      if (row != undefined) {
        this.form.parentId = row.id;
      }
      this.title = "添加仓库";
      this.open = true;
    },

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.deleteFlag=true;
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      this.getTreeselect();
      const id = row.id || this.ids
      this.currentDataId = id;
      getWarehouse(id).then(response => {
        this.form = response.data;
        this.title = "修改仓库";
        this.open = true;

      });
    },
    /** 提交按钮 */
    submitForm() {
      if(this.form.parentId==0){
        this.form.warehouseType = "kf";
      }else {
        this.form.warehouseType = "kq";
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateWarehouse(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addWarehouse(this.form).then(response => {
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
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function() {
        return delWarehouse(ids);
      }).then(() => {
        this.open=false;
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();

      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/warehouse/export', {
        ...this.queryParams
      }, `warehouse_${new Date().getTime()}.xlsx`)
    }

  }
};
</script>
<style >
  .el-dialog__body{
    padding-top:0px;
  }
</style>
